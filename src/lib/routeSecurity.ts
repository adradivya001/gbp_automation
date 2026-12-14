import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';

/**
 * Timing-safe string comparison to protect against timing attacks.
 */
export function timingSafeEqualStrings(a: string, b: string): boolean {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Validates automated cron endpoints.
 * STRICT SECURITY: Fails closed. If CRON_SECRET is not configured or blank in environment variables,
 * the route immediately rejects requests with HTTP 500 to prevent public execution.
 */
export function validateCronSecret(request: NextRequest): { authorized: boolean; response?: NextResponse } {
  const cronSecret = process.env.CRON_SECRET;

  if (!cronSecret || cronSecret.trim().length === 0) {
    console.error('[Security Alert] Automated endpoint failed closed: CRON_SECRET is missing or empty in environment.');
    return {
      authorized: false,
      response: NextResponse.json(
        { error: 'Server misconfiguration: CRON_SECRET is not configured. Access denied.' },
        { status: 500 }
      ),
    };
  }

  const authHeader = request.headers.get('authorization') || '';
  const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.substring(7).trim() : '';

  const { searchParams } = new URL(request.url);
  const querySecret = (searchParams.get('secret') || '').trim();

  const isBearerValid = bearerToken ? timingSafeEqualStrings(bearerToken, cronSecret) : false;
  const isQueryValid = querySecret ? timingSafeEqualStrings(querySecret, cronSecret) : false;

  if (!isBearerValid && !isQueryValid) {
    return {
      authorized: false,
      response: NextResponse.json(
        { error: 'Unauthorized: Invalid or missing authentication secret.' },
        { status: 401 }
      ),
    };
  }

  return { authorized: true };
}

/**
 * Validates internal application requests for protected automation routes.
 * Accepts:
 * 1. Valid CRON_SECRET (via Bearer or query param `secret`)
 * 2. Valid internal client/session token (via header `x-app-secret` or matching NEXT_PUBLIC_SUPABASE_ANON_KEY)
 * 3. Safe browser same-origin requests (Origin / Sec-Fetch-Site matching current host)
 */
export function validateAppOrCronAccess(request: NextRequest): { authorized: boolean; response?: NextResponse } {
  const cronSecret = process.env.CRON_SECRET;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  const authHeader = request.headers.get('authorization') || '';
  const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.substring(7).trim() : '';

  const { searchParams } = new URL(request.url);
  const querySecret = (searchParams.get('secret') || '').trim();
  const customSecret = (request.headers.get('x-app-secret') || '').trim();

  // 1. Check CRON_SECRET if configured
  if (cronSecret && cronSecret.trim().length > 0) {
    if (bearerToken && timingSafeEqualStrings(bearerToken, cronSecret)) return { authorized: true };
    if (querySecret && timingSafeEqualStrings(querySecret, cronSecret)) return { authorized: true };
    if (customSecret && timingSafeEqualStrings(customSecret, cronSecret)) return { authorized: true };
  }

  // 2. Check Supabase Anon Key authentication header
  if (anonKey && bearerToken && timingSafeEqualStrings(bearerToken, anonKey)) {
    return { authorized: true };
  }

  // 3. Check Same-Origin browser verification for legitimate frontend UI calls
  const origin = request.headers.get('origin');
  const host = request.headers.get('host');
  const secFetchSite = request.headers.get('sec-fetch-site');

  if (secFetchSite === 'same-origin' || (origin && host && origin.includes(host))) {
    return { authorized: true };
  }

  // Fail closed if none match
  return {
    authorized: false,
    response: NextResponse.json(
      { error: 'Unauthorized: Request failed security authentication.' },
      { status: 401 }
    ),
  };
}
