import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { getRankViaSerpApi, getRankViaPuppeteer } from '@/lib/rankService';
import { isClinicAutomationEnabled } from '@/lib/automationStatus';

export async function POST(req: NextRequest) {
  try {
    const { client_id, target_keywords, check_ranks = false } = await req.json();

    if (!client_id) {
      return NextResponse.json({ error: 'Missing client_id' }, { status: 400 });
    }

    if (!isClinicAutomationEnabled(client_id)) {
      return NextResponse.json({ error: 'Automation is switched OFF for this clinic.', skipped: true }, { status: 403 });
    }

    if (!Array.isArray(target_keywords)) {
      return NextResponse.json({ error: 'target_keywords must be an array of strings' }, { status: 400 });
    }

    // Clean, trim, and deduplicate
    const cleanKeywords = Array.from(
      new Set(target_keywords.map((k: string) => (k || '').trim()).filter(Boolean))
    );

    // 1. Fetch current client data
    const { data: client, error: clientErr } = await supabaseAdmin
      .from('gbp_clients')
      .select('*')
      .eq('id', client_id)
      .single();

    if (clientErr || !client) {
      return NextResponse.json({ error: `Client not found: ${clientErr?.message}` }, { status: 404 });
    }

    // 2. Prepare onboarding_details and rank_history
    const onboardingDetails = client.onboarding_details || {};
    const rankHistory = [...(onboardingDetails.rank_history || [])];
    const todayStr = new Date().toISOString().split('T')[0];

    // Determine current rankings map from the latest entry
    let latestEntry = rankHistory.length > 0 ? { ...rankHistory[rankHistory.length - 1] } : null;
    if (!latestEntry) {
      latestEntry = { date: todayStr, rankings: {} };
      rankHistory.push(latestEntry);
    } else if (latestEntry.date !== todayStr) {
      // Create new today entry cloned from latest
      latestEntry = { date: todayStr, rankings: { ...(latestEntry.rankings || {}) } };
      rankHistory.push(latestEntry);
    } else {
      // Update the today entry in place
      latestEntry = { ...latestEntry, rankings: { ...(latestEntry.rankings || {}) } };
      rankHistory[rankHistory.length - 1] = latestEntry;
    }

    const currentRankings: Record<string, any> = { ...latestEntry.rankings };

    // 3. For any keyword removed from target_keywords, we can keep or clean rankings.
    // For any new keyword added, if check_ranks is true, query its rank!
    if (check_ranks) {
      const serviceArea = client.service_area || '';
      for (const kw of cleanKeywords) {
        if (currentRankings[kw] === undefined) {
          let rank: number | null = null;
          const query = kw.toLowerCase().includes('in ') || kw.toLowerCase().includes('near ')
            ? kw 
            : `${kw} in ${serviceArea}`;

          try {
            rank = await getRankViaSerpApi(client.company_name, query);
          } catch (serpErr: any) {
            console.warn(`Rank Check failed via SerpApi for "${query}", falling back to Puppeteer:`, serpErr.message);
            try {
              rank = await getRankViaPuppeteer(client.company_name, query);
            } catch (pupErr: any) {
              console.error(`Puppeteer fallback failed for "${query}":`, pupErr.message);
            }
          }

          currentRankings[kw] = rank !== null ? rank : '20+';
        }
      }
    } else {
      // Just initialize missing keywords with default pending/20+ status so they render in table immediately
      for (const kw of cleanKeywords) {
        if (currentRankings[kw] === undefined) {
          currentRankings[kw] = '20+';
        }
      }
    }

    latestEntry.rankings = currentRankings;
    onboardingDetails.rank_history = rankHistory;

    // 4. Update gbp_clients
    const { data: updatedClient, error: updateErr } = await supabaseAdmin
      .from('gbp_clients')
      .update({
        target_keywords: cleanKeywords,
        onboarding_details: onboardingDetails
      })
      .eq('id', client_id)
      .select()
      .single();

    if (updateErr) {
      throw updateErr;
    }

    // 5. Update gbp_automations
    await supabaseAdmin
      .from('gbp_automations')
      .update({ target_keywords: cleanKeywords })
      .eq('client_id', client_id);

    return NextResponse.json({
      success: true,
      message: 'Target keywords updated successfully.',
      target_keywords: cleanKeywords,
      client: updatedClient
    });

  } catch (error: any) {
    console.error('Update Keywords API failed:', error.message);
    return NextResponse.json(
      { error: 'Internal Server Error', details: error.message },
      { status: 500 }
    );
  }
}
