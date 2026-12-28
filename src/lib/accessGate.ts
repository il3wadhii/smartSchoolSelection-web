// Coming-soon gate: shared server-side helpers (middleware, gate page, route handlers).
// The API lives on another host, so the WEB site sets/reads the cookie; the API only
// signs the value (POST /api/access/redeem) and judges it (GET /api/access/status).
// No secret is needed on the web side: the API checks the signature.

export const ACCESS_COOKIE = 'ssg_access'
export const ACCESS_MAX_AGE = 2592000 // 30 days, same as the API
// <expiresSeconds>.<24 hex id>.<64 hex HMAC>  (see the API's ACCESS_GATE_README)
export const ACCESS_COOKIE_RE = /^\d{9,12}\.[0-9a-f]{24}\.[0-9a-f]{64}$/

/**
 * Base URL for SERVER-side calls to the API. Same env names as next.config.js:
 * API_PROXY_TARGET (local API, e.g. http://localhost:3001) first, then
 * NEXT_PUBLIC_API_URL, then the local default. The local address is preferred on
 * purpose: the API counts requests per IP behind one trusted proxy, and a call
 * through the public host would show every visitor as the server itself.
 */
export function apiBase(): string {
  const base = process.env.API_PROXY_TARGET || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'
  return base.replace(/\/+$/, '')
}

/** Visitor IP as set by our own reverse proxy (last X-Forwarded-For entry), forwarded so the API's limits are per visitor. */
export function clientIpHeader(headers: Headers): Record<string, string> {
  const xff = headers.get('x-forwarded-for')
  const last = xff ? xff.split(',').pop()?.trim() : headers.get('x-real-ip')?.trim()
  return last ? { 'x-forwarded-for': last } : {}
}

export type AccessStatus = { gateOn: boolean; letIn: boolean }

let gateOffUntil = 0 // when the gate is off we skip the call for a few seconds

/**
 * Asks the API whether this browser may see the site.
 * Returns null when the API cannot be reached or answers oddly: callers FAIL CLOSED
 * (the visitor sees the gate page, never the site).
 */
export async function checkAccess(cookieValue?: string): Promise<AccessStatus | null> {
  if (Date.now() < gateOffUntil) return { gateOn: false, letIn: true }
  try {
    const headers: Record<string, string> = {}
    if (cookieValue && ACCESS_COOKIE_RE.test(cookieValue)) headers['x-access-cookie'] = cookieValue
    const res = await fetch(`${apiBase()}/api/access/status`, {
      headers,
      cache: 'no-store',
      signal: AbortSignal.timeout(3000),
    })
    if (!res.ok) return null
    const json = await res.json()
    const d = json?.data
    if (!d || typeof d.gateOn !== 'boolean' || typeof d.letIn !== 'boolean') return null
    if (!d.gateOn) gateOffUntil = Date.now() + 10000
    return { gateOn: d.gateOn, letIn: d.letIn }
  } catch {
    return null
  }
}
