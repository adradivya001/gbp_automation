import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';

// GET endpoint to return data for all clients to feed the Tampermonkey Userscript / dashboard
// Read-only endpoint: DOES NOT invoke OpenAI or Gemini.
export async function GET(request: NextRequest) {
  // Add CORS headers to allow local Tampermonkey requests from https://business.google.com
  const headers = new Headers({
    'Access-Control-Allow-Origin': 'https://business.google.com',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Credentials': 'true'
  });

  try {
    // 1. Fetch all clients
    const { data: clients, error: clientsErr } = await supabaseAdmin
      .from('gbp_clients')
      .select('*, gbp_automations(*)')
      .order('created_at', { ascending: false });

    if (clientsErr || !clients) {
      throw new Error(`Failed to fetch clients: ${clientsErr?.message}`);
    }

    const payloadList = [];

    for (const client of clients) {
      // 2. Fetch connection payload
      const { data: gbpAccount } = await supabaseAdmin
        .from('gbp_accounts')
        .select('*')
        .eq('client_id', client.id)
        .maybeSingle();

      const { data: reviews } = await supabaseAdmin
        .from('gbp_reviews')
        .select('*')
        .eq('client_id', client.id);

      const businessType = client.onboarding_details?.business_type || 'healthcare';

      // 3. Retrieve existing pending or draft post from database (read-only, no AI generation)
      let nextPostCopy = 'No pending draft found. Schedule a post or run daily engagement.';

      const { data: pendingPost } = await supabaseAdmin
        .from('gbp_posts')
        .select('post_text, topic, call_to_action_type')
        .eq('client_id', client.id)
        .in('status', ['draft', 'scheduled'])
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (pendingPost?.post_text) {
        nextPostCopy = pendingPost.post_text;
      } else if (!gbpAccount?.ai_optimized_payload) {
        nextPostCopy = 'No topic blueprint found. Recalculate optimization first.';
      }

      payloadList.push({
        id: client.id,
        companyName: client.company_name,
        businessType,
        logoUrl: client.logo_url,
        buildingImageUrl: client.building_image_url,
        optimizedPayload: gbpAccount?.ai_optimized_payload || null,
        nextPostCopy,
        reviews: reviews || []
      });
    }

    return NextResponse.json({ clients: payloadList }, { headers });
  } catch (error: any) {
    console.error('Pending actions API error:', error.message);
    return NextResponse.json({ error: error.message }, { status: 500, headers });
  }
}

// Handle OPTIONS preflight requests for CORS
export async function OPTIONS(request: NextRequest) {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': 'https://business.google.com',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Allow-Credentials': 'true'
    }
  });
}
