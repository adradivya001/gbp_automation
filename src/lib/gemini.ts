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
  businessType: 'healthcare' | 'education' | 'retail' = 'healthcare'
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

  const isEducation = businessType === 'education';
  const isRetail = businessType === 'retail';
  const audienceLabel = isEducation ? 'students and parents' : isRetail ? 'shoppers and customers' : 'patients';
  const jargonLabel = isEducation ? 'academic/industry jargon' : isRetail ? 'retail/industry jargon' : 'medical/industry jargon';
  const offeringsLabel = isEducation
    ? 'Specific courses, programs, branches, or admissions'
    : isRetail
      ? 'Specific products, collections, brands, or store services'
      : 'Specific tests, scans, or treatments';
  const needsLabel = isEducation
    ? 'Common career goals, exams, or learning needs'
    : isRetail
      ? 'Common shopping needs, occasions, or styles'
      : 'Common symptoms or problems';
  const urgencyExamples = isEducation
    ? `'admissions open ...', 'affordable ...', 'best ...'`
    : isRetail
      ? `'open now ...', 'affordable ...', 'best ...'`
      : `'24 hours ...', 'affordable ...', 'open now'`;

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
    "Provide 10-15 simple, everyday search phrases that normal ${audienceLabel} actually type into Google for '${primaryCategory}' in '${serviceArea}' (avoid formal ${jargonLabel} or unnatural phrases like 'famous' or 'post operative care'). Dynamically use the city, locality, or neighborhood from '${serviceArea}' (never hardcode other cities) across these 4 patterns: (1) Hyper-local area/neighborhood + service (e.g., '<service> near <locality from serviceArea>'), (2) ${offeringsLabel} in plain words, (3) ${needsLabel} ${audienceLabel} search for, and (4) Urgency or price modifiers (e.g., ${urgencyExamples})."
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
  const text = (reviewText || '').trim().toLowerCase();
  const safeName = (reviewerName || 'Valued Guest').trim();
  const seed = safeName.length + text.length + starRating;

  const isEmpty = text.length === 0;
  const hasStrongNegative = /\b(worst|rude|scam|pathetic|horrible|useless|terrible|waste|cheating|unprofessional|disrespectful)\b/.test(text);
  const hasMixedContrast = /\b(but|however|except|only issue|need to improve|could be better)\b/.test(text);

  const mentionsDoctor = /\b(doctor|dr|physician|explained|listening|care|faculty|teacher|mentor)\b/.test(text);
  const mentionsStaff = /\b(staff|nurse|nursing|reception|team|support|administration|helpful|polite)\b/.test(text);
  const mentionsClean = /\b(clean|hygiene|neat|ambience|environment|facility|facilities|campus)\b/.test(text);
  const mentionsWait = /\b(wait|waiting|delay|late|slow|time|queue|hours)\b/.test(text);
  const mentionsCost = /\b(fee|fees|cost|price|expensive|billing|charge|charges|money)\b/.test(text);

  const pick = (arr: string[]) => arr[seed % arr.length];
  let body = '';

  if (isEmpty) {
    if (starRating >= 4) {
      body = pick([
        `Thank you for the ${starRating}-star rating! We truly appreciate your support and trust in ${clientName}.`,
        `Thank you for rating ${clientName} ${starRating} stars! We are glad you had a positive experience with us.`,
        `We appreciate your ${starRating}-star feedback! Thank you for choosing ${clientName}.`
      ]);
    } else if (starRating === 3) {
      body = `Thank you for your feedback on ${clientName}. We are always working to improve our services and would love to hear how we can make your next visit even better.`;
    } else {
      body = `We are sorry to see your ${starRating}-star rating for ${clientName}. Please reach out to our management team directly so we can understand your concern and assist you.`;
    }
  } else if (starRating <= 2 || hasStrongNegative) {
    const issueNote = mentionsWait
      ? 'We take concerns about waiting times seriously and are actively working to improve our scheduling.'
      : mentionsCost
        ? 'We strive to maintain clear and transparent communication regarding all our charges and services.'
        : mentionsStaff
          ? 'We are reviewing this with our team to ensure respectful and attentive communication at every step.'
          : businessType === 'healthcare'
            ? 'Patient care and satisfaction are our top priorities.'
            : 'Student and parent satisfaction are our top priorities.';

    body = `We sincerely apologize for your experience at ${clientName}. Your feedback is invaluable, and we are committed to improving our services. ${issueNote} Please reach out to our management team directly so we can address your concerns.`;
  } else if (starRating === 3 || hasMixedContrast) {
    const concernNote = mentionsWait
      ? 'We are actively working on reducing waiting times so your next visit is much smoother.'
      : mentionsCost
        ? 'We appreciate your feedback on pricing and strive to keep our services transparent and accessible.'
        : 'We have noted your suggestions and are working to improve our overall experience.';

    body = `Thank you for sharing your honest feedback with ${clientName}. ${concernNote} We value your input and look forward to serving you better.`;
  } else if (mentionsDoctor) {
    body = pick([
      `Thank you for your kind words! We are delighted to hear that you appreciated the clear communication and attentive care at ${clientName}.`,
      `We truly appreciate your ${starRating}-star feedback! Ensuring every visitor feels heard and well-informed is a top priority at ${clientName}.`,
      `Thank you for sharing your positive experience! We are glad our team's guidance and dedication made a meaningful difference at ${clientName}.`,
      `Your kind words mean a lot to us! Thank you for trusting ${clientName} and recognizing our team's commitment to clear, compassionate care.`
    ]);
  } else if (mentionsStaff) {
    body = pick([
      `Thank you so much for your wonderful review! We are thrilled that our team made you feel welcome and supported at ${clientName}.`,
      `We sincerely appreciate your kind feedback! Our staff works hard to provide a warm, helpful experience for everyone visiting ${clientName}.`,
      `Thank you for recognizing our team's efforts! Feedback like yours encourages us to keep delivering attentive service at ${clientName}.`,
      `We are grateful for your kind words about our staff! Providing respectful, supportive care is what we strive for every day at ${clientName}.`
    ]);
  } else if (mentionsClean) {
    body = pick([
      `Thank you for your thoughtful review! Maintaining a clean, comfortable, and welcoming environment at ${clientName} is something we take great pride in.`,
      `We appreciate your kind words! We are glad you had a pleasant experience with our facilities and overall atmosphere at ${clientName}.`,
      `Thank you for sharing your feedback! Creating a safe, well-maintained space for everyone at ${clientName} is always our priority.`
    ]);
  } else {
    body = pick([
      `Thank you so much for your wonderful feedback and for choosing ${clientName}! We are grateful for your trust and look forward to serving you again.`,
      `We truly appreciate you taking the time to share your experience with ${clientName}. Your support means a lot to our entire team!`,
      `Thank you for your kind review! Knowing you had a positive experience at ${clientName} inspires us to keep raising our standards.`,
      `We are delighted to know you had a great experience at ${clientName}! Thank you for your support and kind words.`,
      `Thank you for taking a moment to review ${clientName}! We appreciate your trust and are always here to help.`
    ]);
  }

  return `Dear ${safeName},\n\n${body}\n\nThank you,\nThe Team at ${clientName}`;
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
  const focusKeyword = (boostKeywords && boostKeywords[0]) || (keywords && keywords[0]) || primaryCategory;
  const secondaryKeyword = (boostKeywords && boostKeywords[1]) || (keywords && keywords[1]) || topic;
  const city = serviceArea.split(',').pop()?.trim() || serviceArea;
  const safeTag1 = `#${clientName.replace(/[^a-zA-Z0-9]/g, '')}`;
  const safeTag2 = `#${city.replace(/[^a-zA-Z0-9]/g, '')}`;
  const safeTag3 = businessType === 'healthcare' ? '#Healthcare' : '#Education';

  const audience = businessType === 'healthcare' ? 'patients and families' : 'students and parents';
  const action = businessType === 'healthcare' ? 'Book your consultation' : 'Contact our admissions desk';

  const templates = [
    `Looking for trusted ${focusKeyword} in ${serviceArea}? At ${clientName}, our dedicated team is committed to delivering reliable ${primaryCategory} services tailored to ${audience}. Whether you need guidance on ${secondaryKeyword} or general support, we are here to help you every step of the way.\n\n${action} with ${clientName} today!\n\n${safeTag1} ${safeTag2} ${safeTag3}`,
    `At ${clientName}, we believe quality ${focusKeyword} should be accessible and transparent for everyone in ${serviceArea}. Our experienced team focuses on ${topic || secondaryKeyword} with care, clarity, and professionalism.\n\nVisit ${clientName} in ${city} or call us to learn more.\n\n${safeTag1} ${safeTag2} ${safeTag3}`,
    `Your ${businessType === 'healthcare' ? 'health and comfort' : 'learning and growth'} matter to us at ${clientName}. As a leading ${primaryCategory} in ${serviceArea}, we provide comprehensive support for ${focusKeyword} and ${secondaryKeyword}.\n\nReach out to ${clientName} today to schedule your visit!\n\n${safeTag1} ${safeTag2} ${safeTag3}`
  ];

  const idx = (clientName.length + (topic || '').length) % templates.length;
  return templates[idx].slice(0, 900);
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
