/**
 * Core AI module: Re-routes all 5 core functions through the centralized Anthropic Claude AI Service.
 * Preserves exact signatures, types, and JSON outputs.
 */

import { executeCentralizedAI, TASK_MAX_OUTPUT_TOKENS, ANTHROPIC_MODEL } from './aiService';

export { ANTHROPIC_MODEL, TASK_MAX_OUTPUT_TOKENS };

export interface CompetitorDataForAI {
  name?: string;
  categories?: string[];
  reviews?: string;
  competitor_name?: string;
  categories_found?: string[];
  reviews_scraped?: string;
  maps_place_id?: string;
}

export interface OptimizationPayload {
  gaps_identified: string[];
  recommended_categories: {
    primary: string;
    secondary: string[];
  };
  keyword_recommendations: string[];
  suggested_profile_description: string;
  weekly_posting_plan: {
    week: number;
    topic: string;
    cta: 'BOOK' | 'LEARN_MORE' | 'ORDER' | 'NONE';
  }[];
  faqs: {
    question: string;
    answer: string;
  }[];
}

export interface SalesStoryResponse {
  full_pitch_script: string;
  competitor_weaknesses: string[];
  client_opportunities: string[];
  recommended_categories: {
    primary: string;
    secondary: string[];
  };
  sample_post: string;
}

/**
 * 1. Feeds competitor scraper results to AI to generate structured GMB optimization ideas.
 */
export async function getSEORecommendations(
  clientName: string,
  primaryCategory: string,
  serviceArea: string,
  targetKeywords: string[],
  competitorsData: CompetitorDataForAI[],
  businessType: 'healthcare' | 'education' = 'healthcare'
): Promise<OptimizationPayload> {
  // Truncate and bound competitor data to avoid excessive input tokens
  const formattedCompetitors = competitorsData
    .slice(0, 5) // Bound to top 5 competitors max
    .map((c, i) => {
      const name = c.competitor_name || c.name || `Competitor ${i + 1}`;
      const cats = (c.categories_found || c.categories || []).slice(0, 5);
      const reviews = (c.reviews_scraped || c.reviews || 'No reviews available.').substring(0, 300); // Truncate review context
      return `Competitor #${i + 1}:\nName: ${name}\nCategories: ${cats.join(', ')}\nReviews:\n${reviews}`;
    })
    .join('\n\n====================\n\n');

  const prompt = `
You are an expert Google Business Profile (GBP) Local SEO Architect specializing in ${businessType}.
Our client is: "${clientName}"
Category: "${primaryCategory}"
Service Area: "${serviceArea}"
Target Keywords: ${targetKeywords.slice(0, 10).join(', ')}

Here is the competitor intelligence scraped from local Google Maps listings:
${formattedCompetitors}

TASK:
Analyze the competitive landscape and generate actionable local SEO recommendations.
Respond ONLY with a valid JSON object matching this schema exactly (NO markdown code blocks, NO preamble, raw JSON only):
{
  "gaps_identified": [
    "Identify 3-5 concrete operational or category gaps based on competitor analysis"
  ],
  "recommended_categories": {
    "primary": "The absolute best primary category for Google Maps",
    "secondary": ["2 to 4 recommended secondary categories"]
  },
  "keyword_recommendations": [
    "Provide 10-15 high-intent, hyper-local search phrases"
  ],
  "suggested_profile_description": "Write a 500-650 character SEO-optimized profile description integrating target keywords naturally.",
  "weekly_posting_plan": [
    {
      "week": 1,
      "topic": "Engaging weekly topic targeting local community needs",
      "cta": "LEARN_MORE"
    },
    {
      "week": 2,
      "topic": "Topic focusing on specialized treatments, services, or admissions",
      "cta": "BOOK"
    },
    {
      "week": 3,
      "topic": "Topic answering a common local patient/student question",
      "cta": "LEARN_MORE"
    },
    {
      "week": 4,
      "topic": "Topic highlighting technology, facilities, or customer trust",
      "cta": "BOOK"
    }
  ],
  "faqs": [
    {
      "question": "Common localized question 1?",
      "answer": "Professional, direct answer under 200 characters."
    },
    {
      "question": "Common localized question 2?",
      "answer": "Professional, direct answer under 200 characters."
    },
    {
      "question": "Common localized question 3?",
      "answer": "Professional, direct answer under 200 characters."
    }
  ]
}
`;

  const cacheKey = `seo_rec:${clientName.toLowerCase().replace(/\s+/g, '_')}:${primaryCategory.toLowerCase().replace(/\s+/g, '_')}`;

  const { rawText } = await executeCentralizedAI({
    task: 'seo_recommendations',
    prompt,
    systemPrompt: 'You are an expert Google Business Profile SEO Architect. Always respond with strict, valid JSON only.',
    temperature: 0.2,
    rateLimitKey: clientName,
    cacheKey,
    cacheTTLSeconds: 30 * 24 * 3600, // 30-day cache
  });

  try {
    const cleaned = rawText.replace(/```json\s*/gi, '').replace(/```\s*$/gi, '').trim();
    return JSON.parse(cleaned) as OptimizationPayload;
  } catch (err: any) {
    console.error('Failed to parse Anthropic SEO output as JSON. Raw output:', rawText);
    throw new Error(`AI generated invalid JSON payload for SEO recommendations: ${err.message}`);
  }
}

/**
 * 2. Generates a HIPAA-compliant / friendly professional reply to a customer review.
 */
export async function generateReviewReply(
  clientName: string,
  reviewerName: string,
  reviewText: string,
  starRating: number,
  businessType: 'healthcare' | 'education' = 'healthcare'
): Promise<string> {
  const boundedReviewText = (reviewText || 'No comment provided').substring(0, 500);

  const prompt = `
You are an expert PR spokesperson and relations manager for "${clientName}".
Write a professional, polite response to a user's Google review.

REVIEW DETAILS:
- Reviewer Name: ${reviewerName}
- Star Rating: ${starRating} Stars
- Review Comment: "${boundedReviewText}"

${
  businessType === 'healthcare'
    ? `CRITICAL HEALTHCARE COMPLIANCE RULES:
1. Never violate patient privacy (HIPAA): Do not confirm whether the reviewer is/was actually a patient. Do not mention clinical terms, treatments, diagnoses, or appointments.
2. Keep it general and warm: Speak generally about dedication to care and safety.
3. If POSITIVE (4-5 Stars): Thank them warmly for their feedback and for choosing "${clientName}".
4. If MODERATE (3 Stars): Write a balanced, neutral response acknowledging areas for improvement.
5. If NEGATIVE (1-2 Stars): Write a professional, polite, apologetic response without validating clinical claims. Invite offline contact.`
    : `EDUCATION SECTOR CUSTOMER SERVICE RULES:
1. Be responsive and helpful. Address reviewer directly.
2. If POSITIVE (4-5 Stars): Congratulate and thank them warmly.
3. If MODERATE (3 Stars): Balanced acknowledgment of feedback.
4. If NEGATIVE (1-2 Stars): Express sincere concern and invite offline contact with Admissions or Administration.`
}

LENGTH: Under 350 characters.
SIGN-OFF: Sign off as "The Team at ${clientName}" or "${clientName}". NEVER use placeholders like "[Your Name]".
OUTPUT ONLY the final response text.
`;

  const cacheKey = `review_reply:${clientName}:${reviewerName}:${starRating}:${boundedReviewText.substring(0, 50)}`;

  const { rawText } = await executeCentralizedAI({
    task: 'review_reply',
    prompt,
    systemPrompt: 'You are an expert customer service and PR spokesperson. Output only the finished reply text.',
    temperature: 0.5,
    rateLimitKey: clientName,
    cacheKey,
    cacheTTLSeconds: 7 * 24 * 3600,
  });

  return rawText.trim();
}

/**
 * 3. Generates an SEO post copy blueprint update.
 */
export async function generatePostCopy(
  clientName: string,
  primaryCategory: string,
  serviceArea: string,
  keywords: string[],
  topic: string,
  businessType: 'healthcare' | 'education',
  boostKeywords?: string[]
): Promise<string> {
  const boundedKeywords = (keywords || []).slice(0, 8);
  const boundedBoost = (boostKeywords || []).slice(0, 5);

  const prompt = `
You are an expert copywriter for ${businessType === 'healthcare' ? 'healthcare clinics and hospitals' : 'educational institutions'}.
Write an engaging, SEO-optimized Google Business Profile Post update (under 900 characters) for our client.

BUSINESS DETAILS:
- Name: ${clientName}
- Category: ${primaryCategory}
- Location: ${serviceArea}
- Target Keywords: ${boundedKeywords.join(', ')}
${boundedBoost.length > 0 ? `- Focus Keywords to naturally emphasize: ${boundedBoost.join(', ')}` : ''}

POST BLUEPRINT TOPIC:
"${topic}"

REQUIREMENTS:
- Informative and professional tone.
- Friendly call-to-action (CTA) invite at the end.
- Under 900 characters (strictly fit GMB length restrictions).
- 2-3 relevant hashtags at the very bottom.
- Output ONLY the final post text. Do not include markdown headers or title styling.
`;

  const cacheKey = `post_copy:${clientName}:${topic}:${boundedKeywords.join(',')}`;

  const { rawText } = await executeCentralizedAI({
    task: 'post_copy',
    prompt,
    systemPrompt: 'You are a professional social media copywriter for Google Business Profiles. Output ONLY the post body text.',
    temperature: 0.6,
    rateLimitKey: clientName,
    cacheKey,
    cacheTTLSeconds: 14 * 24 * 3600,
  });

  return rawText.trim();
}

/**
 * 4. Generates monthly trending SEO keywords, optimal Google categories, and seasonal FAQs for a specific niche.
 */
export async function generateNicheTrendsForMonth(
  niche: string,
  categoryType: string
): Promise<{ trendingKeywords: string[]; recommendedCategories: string[]; faqs: string[] }> {
  const currentMonthYear = new Date().toLocaleString('default', { month: 'long', year: 'numeric' });
  const cacheKey = `niche_trends:${currentMonthYear}:${niche.toLowerCase().replace(/\s+/g, '_')}`;

  const prompt = `You are a Senior SEO Strategy Expert for local business optimization on Google Maps.
We are conducting monthly niche search trend research for: "${niche}" (in the "${categoryType}" sector) for the period: ${currentMonthYear}.

Please analyze current seasonal search intent and provide:
1. 10 to 12 high-ranking local search keywords actively typed into Google Maps.
2. 3 optimal Google Business Profile primary and secondary categories.
3. 3 top seasonal FAQs with high local search volume.

Respond ONLY with a valid JSON object in this exact format (no markdown code blocks, raw JSON only):
{
  "trendingKeywords": ["keyword 1", "keyword 2", "keyword 3"],
  "recommendedCategories": ["Category 1", "Category 2", "Category 3"],
  "faqs": ["Question 1?", "Question 2?", "Question 3?"]
}`;

  try {
    const { rawText } = await executeCentralizedAI({
      task: 'niche_trends',
      prompt,
      systemPrompt: 'You are a Senior Local SEO Strategist. Always respond with strict, valid JSON only.',
      temperature: 0.3,
      rateLimitKey: `niche_${categoryType}`,
      cacheKey,
      cacheTTLSeconds: 30 * 24 * 3600, // Cache for the full month
    });

    const cleaned = rawText.replace(/```json\s*/gi, '').replace(/```\s*$/gi, '').trim();
    const parsed = JSON.parse(cleaned);

    return {
      trendingKeywords: Array.isArray(parsed.trendingKeywords) ? parsed.trendingKeywords : [],
      recommendedCategories: Array.isArray(parsed.recommendedCategories) ? parsed.recommendedCategories : [],
      faqs: Array.isArray(parsed.faqs) ? parsed.faqs : [],
    };
  } catch (err: any) {
    console.error(`AI Niche Trends generation failed for "${niche}":`, err.message);
    return {
      trendingKeywords: [`best ${niche.toLowerCase()} near me`, `top ${niche.toLowerCase()} clinic`, `affordable ${niche.toLowerCase()} services`],
      recommendedCategories: [niche, 'Medical Clinic', 'Educational Institution'],
      faqs: [`What are the consultation timings for ${niche}?`, `How much does treatment cost at ${niche}?`, `How do I book an appointment?`],
    };
  }
}

/**
 * 5. Generates a non-technical sales pitch based on scraped GBP data to help sell the service to prospects.
 */
export async function generateSalesStory(
  businessName: string,
  businessType: string,
  targetKeywords: string[],
  exactRank: number | string,
  clientData: any,
  competitorsData: CompetitorDataForAI[]
): Promise<SalesStoryResponse> {
  const boundedCompetitors = (competitorsData || []).slice(0, 3).map((c, i) => {
    const name = c.competitor_name || c.name || `Competitor ${i + 1}`;
    const cats = (c.categories_found || c.categories || []).slice(0, 3);
    const reviews = (c.reviews_scraped || c.reviews || 'No reviews available.').substring(0, 200);
    return `Competitor #${i + 1}:\nName: ${name}\nCategories: ${cats.join(', ')}\nReviews:\n${reviews}`;
  }).join('\n\n');

  const clientBlock = `Name: ${clientData.competitor_name || businessName}\nCurrent Rank for Target Keyword: #${exactRank}\nCategories: ${(clientData.categories_found || []).slice(0, 3).join(', ')}`;

  const prompt = `
You are an expert sales consultant for a local SEO automation agency specializing in ${businessType}.
We are pitching our services to a prospect named "${businessName}".

CLIENT PROFILE:
${clientBlock}
Target Keywords: ${(targetKeywords || []).slice(0, 5).join(', ')}

TOP COMPETITORS:
${boundedCompetitors}

TASK:
Analyze this data and generate a compelling, NON-TECHNICAL sales story to pitch our services.
Generate a JSON object matching this schema exactly (NO markdown code blocks, raw JSON only):
{
  "full_pitch_script": "A persuasive 4-5 paragraph sales script. Explain that we are sending their GBP audit report showing rank #${exactRank} and how they are losing leads. Emphasize digital growth, lead generation, website SEO/build, WhatsApp automation, and Instagram support. DO NOT use technical SEO jargon.",
  "competitor_weaknesses": ["3 specific weaknesses found in competitor reviews"],
  "client_opportunities": ["3 actionable ways client can exploit these weaknesses"],
  "recommended_categories": {
    "primary": "The absolute best primary Google Business category for them",
    "secondary": ["2 or 3 other official Google categories to add"]
  },
  "sample_post": "A compelling Google Post under 700 characters highlighting one client opportunity."
}
`;

  const cacheKey = `sales_story:${businessName.toLowerCase().replace(/\s+/g, '_')}:${exactRank}`;

  const { rawText } = await executeCentralizedAI({
    task: 'sales_story',
    prompt,
    systemPrompt: 'You are an expert sales consultant. Always respond with strict, valid JSON only.',
    temperature: 0.2,
    rateLimitKey: businessName,
    cacheKey,
    cacheTTLSeconds: 7 * 24 * 3600, // 7-day cache
  });

  try {
    const cleaned = rawText.replace(/```json\s*/gi, '').replace(/```\s*$/gi, '').trim();
    return JSON.parse(cleaned) as SalesStoryResponse;
  } catch (err: any) {
    console.error('Failed to parse Anthropic sales story output as JSON. Raw output:', rawText);
    throw new Error(`AI generated invalid JSON payload for sales story: ${err.message}`);
  }
}
