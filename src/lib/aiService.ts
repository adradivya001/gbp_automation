/**
 * Centralized AI Service with Anthropic Claude Migration,
 * Persistent & Concurrency-Safe Budget Guardrails,
 * Token Bounding, Caching, Concurrency Locks, and Telemetry.
 */

import Anthropic from '@anthropic-ai/sdk';
import fs from 'fs';
import path from 'path';

// ---------------------------------------------------------------------------
// 1. CONFIGURATION & ENVIRONMENT
// ---------------------------------------------------------------------------

export const ANTHROPIC_MODEL = process.env.ANTHROPIC_MODEL || 'claude-3-5-haiku-20241022';
const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY || '';

// Master toggle: if false, completely rejects AI calls before calling Anthropic. Defaults strictly to false for safety.
export const AI_ENABLED = process.env.AI_ENABLED === 'true';

// Request timeout in milliseconds (default 35 seconds)
export const AI_TIMEOUT_MS = parseInt(process.env.AI_TIMEOUT_MS || '35000', 10);

// Budget limits
export const AI_MAX_REQUESTS_PER_DAY = parseInt(process.env.AI_MAX_REQUESTS_PER_DAY || '100', 10);
export const AI_MAX_REQUESTS_PER_MONTH = parseInt(process.env.AI_MAX_REQUESTS_PER_MONTH || '2000', 10);
export const AI_MAX_CONCURRENT_REQUESTS = parseInt(process.env.AI_MAX_CONCURRENT_REQUESTS || '2', 10);

// Rate limits (per client/user identifier per minute)
export const AI_RATE_LIMIT_PER_MINUTE = parseInt(process.env.AI_RATE_LIMIT_PER_MINUTE || '5', 10);

// Strict output token caps per task
export const TASK_MAX_OUTPUT_TOKENS: Record<string, number> = {
  seo_recommendations: 1200,
  review_reply: 300,
  post_copy: 400,
  niche_trends: 800,
  sales_story: 1000,
};

// Pricing estimation (USD per million tokens) for default claude-3-5-haiku-20241022
const MODEL_PRICING: Record<string, { inputPerM: number; outputPerM: number }> = {
  'claude-3-5-haiku-20241022': { inputPerM: 0.80, outputPerM: 4.00 },
  'claude-3-5-sonnet-20241022': { inputPerM: 3.00, outputPerM: 15.00 },
  'claude-3-haiku-20240307': { inputPerM: 0.25, outputPerM: 1.25 },
};

// ---------------------------------------------------------------------------
// 2. RUNTIME STATE: CONCURRENCY, DEDUPLICATION, IN-MEMORY CACHE & RATE LIMITS
// ---------------------------------------------------------------------------

let activeConcurrentRequests = 0;
const inFlightRequests = new Map<string, Promise<any>>();
const memoryCache = new Map<string, { value: any; expiresAt: number }>();
const clientRateLimitWindow = new Map<string, { count: number; windowStart: number }>();

// ---------------------------------------------------------------------------
// 3. PERSISTENT BUDGET ENGINE (Zero Database Changes - File-Backed State)
// ---------------------------------------------------------------------------

const BUDGET_FILE_PATH = path.join(process.cwd(), '.ai-budget-state.json');

interface LocalBudgetState {
  daily: { date: string; count: number };
  monthly: { month: string; count: number };
}

function loadLocalBudgetState(): LocalBudgetState {
  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];
  const currentMonthStr = todayStr.substring(0, 7);

  const defaultState: LocalBudgetState = {
    daily: { date: todayStr, count: 0 },
    monthly: { month: currentMonthStr, count: 0 },
  };

  try {
    if (fs.existsSync(BUDGET_FILE_PATH)) {
      const data = JSON.parse(fs.readFileSync(BUDGET_FILE_PATH, 'utf8'));
      if (data.daily?.date === todayStr) {
        defaultState.daily = data.daily;
      }
      if (data.monthly?.month === currentMonthStr) {
        defaultState.monthly = data.monthly;
      }
    }
  } catch (err: any) {
    console.warn('[AI Budget] Notice: Local budget file read fallback:', err.message);
  }

  return defaultState;
}

function saveLocalBudgetState(state: LocalBudgetState): void {
  try {
    fs.writeFileSync(BUDGET_FILE_PATH, JSON.stringify(state, null, 2), 'utf8');
  } catch (err: any) {
    console.warn('[AI Budget] Notice: Local budget file write warning:', err.message);
  }
}

/**
 * Reserves a budget slot strictly within application code and filesystem storage.
 * Completely zero database tables, SQL, or RPCs required.
 */
function reserveAIBudgetSlot(): void {
  const state = loadLocalBudgetState();

  if (state.daily.count >= AI_MAX_REQUESTS_PER_DAY) {
    throw new Error(`Daily AI budget limit reached (${AI_MAX_REQUESTS_PER_DAY} requests/day). Generation blocked.`);
  }

  if (state.monthly.count >= AI_MAX_REQUESTS_PER_MONTH) {
    throw new Error(`Monthly AI budget limit reached (${AI_MAX_REQUESTS_PER_MONTH} requests/month). Generation blocked.`);
  }

  // Increment and persist to local filesystem
  state.daily.count++;
  state.monthly.count++;
  saveLocalBudgetState(state);
}

// ---------------------------------------------------------------------------
// 4. ANTHROPIC CLIENT INITIALIZATION
// ---------------------------------------------------------------------------

let anthropicClient: Anthropic | null = null;

export function getAnthropicClient(): Anthropic {
  if (!AI_ENABLED) {
    throw new Error('AI Service is disabled via AI_ENABLED=false. No external AI calls permitted.');
  }

  if (!ANTHROPIC_API_KEY) {
    throw new Error('ANTHROPIC_API_KEY is not defined in environment variables.');
  }

  // Guard against user/session tokens
  if (ANTHROPIC_API_KEY.startsWith('sk-ant-usr')) {
    throw new Error(
      'Invalid Anthropic key format: sk-ant-usr session tokens cannot be used for programmatic API calls. ' +
      'Please configure a valid Anthropic Developer API key (starting with sk-ant-api03) in .env.'
    );
  }

  if (!anthropicClient) {
    anthropicClient = new Anthropic({
      apiKey: ANTHROPIC_API_KEY,
      maxRetries: 0, // Strict cost guardrail: 0 automatic retries
      timeout: AI_TIMEOUT_MS,
    });
  }

  return anthropicClient;
}

// ---------------------------------------------------------------------------
// 5. RATE LIMIT CONTROLS & CACHING
// ---------------------------------------------------------------------------

function checkRateLimit(identifier: string): void {
  const now = Date.now();
  const windowMs = 60 * 1000;
  const current = clientRateLimitWindow.get(identifier);

  if (!current || now - current.windowStart > windowMs) {
    clientRateLimitWindow.set(identifier, { count: 1, windowStart: now });
    return;
  }

  if (current.count >= AI_RATE_LIMIT_PER_MINUTE) {
    throw new Error(`Rate limit exceeded for "${identifier}". Max ${AI_RATE_LIMIT_PER_MINUTE} requests per minute.`);
  }

  current.count++;
}

export function getCachedResult<T>(key: string): T | null {
  const cached = memoryCache.get(key);
  if (!cached) return null;
  if (Date.now() > cached.expiresAt) {
    memoryCache.delete(key);
    return null;
  }
  return cached.value as T;
}

export function setCachedResult<T>(key: string, value: T, ttlSeconds: number): void {
  memoryCache.set(key, {
    value,
    expiresAt: Date.now() + ttlSeconds * 1000,
  });
}

// ---------------------------------------------------------------------------
// 6. CENTRALIZED EXECUTION ENGINE
// ---------------------------------------------------------------------------

export interface CentralizedAIRequestOptions {
  task: 'seo_recommendations' | 'review_reply' | 'post_copy' | 'niche_trends' | 'sales_story';
  prompt: string;
  systemPrompt?: string;
  temperature?: number;
  rateLimitKey?: string;
  cacheKey?: string;
  cacheTTLSeconds?: number;
}

export interface CentralizedAIResponse {
  rawText: string;
  inputTokens: number;
  outputTokens: number;
  model: string;
  estimatedCost: number;
  durationMs: number;
}

export async function executeCentralizedAI(options: CentralizedAIRequestOptions): Promise<CentralizedAIResponse> {
  const {
    task,
    prompt,
    systemPrompt = 'You are an expert AI assistant specializing in Google Business Profile optimization.',
    temperature = 0.3,
    rateLimitKey = 'global',
    cacheKey,
    cacheTTLSeconds = 86400, // 24 hours default
  } = options;

  // 1. Check Cache first
  if (cacheKey) {
    const cached = getCachedResult<CentralizedAIResponse>(cacheKey);
    if (cached) {
      console.log(`[AI Cache Hit] Returning cached response for key "${cacheKey}" ($0.00 spent).`);
      return cached;
    }
  }

  // 2. Check Deduplication (in-flight identical requests)
  const dedupKey = cacheKey || `${task}:${prompt.substring(0, 100)}`;
  if (inFlightRequests.has(dedupKey)) {
    console.log(`[AI Deduplication] In-flight request detected for "${dedupKey}". Reusing existing promise.`);
    return inFlightRequests.get(dedupKey)!;
  }

  // 3. Rate Limit check
  checkRateLimit(rateLimitKey);

  // 4. Concurrency check
  if (activeConcurrentRequests >= AI_MAX_CONCURRENT_REQUESTS) {
    throw new Error(`Max concurrent AI requests (${AI_MAX_CONCURRENT_REQUESTS}) reached. Please wait a moment.`);
  }

  // 5. Persistent Budget reservation BEFORE calling Anthropic
  reserveAIBudgetSlot();

  const maxTokens = TASK_MAX_OUTPUT_TOKENS[task] || 500;
  const client = getAnthropicClient();

  const executionPromise = (async () => {
    activeConcurrentRequests++;
    const startTime = Date.now();

    try {
      console.log(`[Anthropic AI Execution] Task: "${task}" | Model: "${ANTHROPIC_MODEL}" | Max Tokens: ${maxTokens}`);

      const response = await client.messages.create({
        model: ANTHROPIC_MODEL,
        max_tokens: maxTokens,
        temperature,
        system: systemPrompt,
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
      });

      const durationMs = Date.now() - startTime;
      const firstBlock = response.content[0];
      const rawText = firstBlock && firstBlock.type === 'text' ? firstBlock.text : '';

      const inputTokens = response.usage?.input_tokens || 0;
      const outputTokens = response.usage?.output_tokens || 0;

      // Estimate cost
      const pricing = MODEL_PRICING[ANTHROPIC_MODEL] || MODEL_PRICING['claude-3-5-haiku-20241022'];
      const estimatedCost = (inputTokens / 1_000_000) * pricing.inputPerM + (outputTokens / 1_000_000) * pricing.outputPerM;

      const result: CentralizedAIResponse = {
        rawText,
        inputTokens,
        outputTokens,
        model: response.model,
        estimatedCost,
        durationMs,
      };

      // Set cache if requested
      if (cacheKey) {
        setCachedResult(cacheKey, result, cacheTTLSeconds);
      }

      console.log(
        `[Anthropic Success] Task: "${task}" | In: ${inputTokens} | Out: ${outputTokens} | Duration: ${durationMs}ms | Cost: $${estimatedCost.toFixed(6)}`
      );

      return result;
    } catch (err: any) {
      console.error(`[Anthropic Error] Task "${task}" failed:`, err.message);
      throw new Error(`AI generation failed (${task}): ${err.message}`);
    } finally {
      activeConcurrentRequests = Math.max(0, activeConcurrentRequests - 1);
      inFlightRequests.delete(dedupKey);
    }
  })();

  inFlightRequests.set(dedupKey, executionPromise);
  return executionPromise;
}
