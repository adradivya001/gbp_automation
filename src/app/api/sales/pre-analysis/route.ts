import { NextRequest, NextResponse } from 'next/server';
import { scrapeCompetitorsWithPuppeteer, scrapePreAnalysisData } from '@/lib/scraperService';
import { generateSalesStory } from '@/lib/gemini';
import { validateAppOrCronAccess } from '@/lib/routeSecurity';

export async function POST(request: NextRequest) {
  // Authentication check: Enforce valid secret or same-origin browser request
  const authCheck = validateAppOrCronAccess(request);
  if (!authCheck.authorized) {
    return authCheck.response!;
  }

  try {
    const body = await request.json();
    const { businessName, location, businessType = 'healthcare', targetKeywords } = body;

    if (!businessName || typeof businessName !== 'string' || businessName.trim().length === 0) {
      return NextResponse.json({ error: 'Missing or invalid businessName' }, { status: 400 });
    }

    if (!location || typeof location !== 'string' || location.trim().length === 0) {
      return NextResponse.json({ error: 'Missing or invalid location' }, { status: 400 });
    }

    // Input length bounding to prevent prompt injection or excessive token usage
    const safeBusinessName = businessName.trim().substring(0, 100);
    const safeLocation = location.trim().substring(0, 100);
    const safeBusinessType = ['healthcare', 'education'].includes(businessType) ? businessType : 'healthcare';
    const safeKeywords = Array.isArray(targetKeywords)
      ? targetKeywords.slice(0, 5).map((k: any) => String(k).substring(0, 50))
      : undefined;

    let primaryKeyword = '';

    if (safeKeywords && safeKeywords.length > 0) {
      primaryKeyword = safeKeywords[0];
    } else {
      console.log(`No keyword provided. Fetching profile directly for ${safeBusinessName} to find category...`);
      const directSearch = await scrapeCompetitorsWithPuppeteer(`${safeBusinessName} ${safeLocation}`, 1);
      if (!directSearch || directSearch.length === 0) {
        return NextResponse.json({ error: 'Could not locate the target business on Google Maps.' }, { status: 404 });
      }
      const category = directSearch[0].categories_found?.[0] || safeBusinessType;
      primaryKeyword = `best ${category}`;
    }
    
    const genericQuery = `${primaryKeyword} in ${safeLocation}`;
    console.log(`Deep scraping pre-analysis for generic query: ${genericQuery}`);
    
    const { exactRank, targetBusiness, competitors } = await scrapePreAnalysisData(safeBusinessName, genericQuery, safeLocation);
    
    if (!targetBusiness) {
      return NextResponse.json({ error: 'Could not locate the target business on Google Maps to analyze it.' }, { status: 404 });
    }
    if (!competitors || competitors.length === 0) {
      return NextResponse.json({ error: 'Found the business, but no competitors to compare against.' }, { status: 400 });
    }

    // 3. Generate Sales Story via Gemini
    console.log(`Generating sales story for ${safeBusinessName} (Rank: ${exactRank})...`);
    const salesStory = await generateSalesStory(
      safeBusinessName,
      safeBusinessType,
      safeKeywords && safeKeywords.length > 0 ? safeKeywords : [primaryKeyword],
      exactRank,
      targetBusiness,
      competitors
    );

    // 4. Return the comprehensive report payload
    return NextResponse.json({
      targetBusiness,
      exactRank,
      competitors,
      salesStory
    });

  } catch (err: any) {
    console.error('Pre-analysis error:', err.message);
    return NextResponse.json({ error: err.message || 'An error occurred during analysis.' }, { status: 500 });
  }
}
