import { NextResponse } from 'next/server'
import {
  ACCESS_COOKIE,
  ACCESS_COOKIE_RE,
  ACCESS_MAX_AGE,
  apiBase,
  clientIpHeader,
} from '@/lib/accessGate'

// Browser -> this route -> API /redeem. On success THIS (web) side sets the cookie:
// HttpOnly, Secure, SameSite=Lax, path /, 30 days. The API is on another host and cannot.
export async function POST(request: Request) {
  let code = ''
  try {
    const body = await request.json()
    code = typeof body?.code === 'string' ? body.code.slice(0, 64) : ''
  } catch {
    return NextResponse.json({ ok: false, kind: 'rejected' }, { status: 400 })
  }

  try {
    const res = await fetch(`${apiBase()}/api/access/redeem`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...clientIpHeader(request.headers) },
      body: JSON.stringify({ code }),
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    })

    if (res.status === 400 || res.status === 429) {
      // one message for wrong, expired, used and too many tries
      return NextResponse.json({ ok: false, kind: 'rejected' }, { status: res.status })
    }
    if (!res.ok) return NextResponse.json({ ok: false, kind: 'unavailable' }, { status: 502 })

    const json = await res.json()
    const value = json?.data?.cookie?.value
    if (typeof value !== 'string' || !ACCESS_COOKIE_RE.test(value)) {
      return NextResponse.json({ ok: false, kind: 'unavailable' }, { status: 502 })
    }

    const out = NextResponse.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } })
    out.cookies.set({
      name: ACCESS_COOKIE,
      value,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production', // plain http on a local machine would drop it
      sameSite: 'lax',
      path: '/',
      maxAge: ACCESS_MAX_AGE,
    })
    return out
  } catch {
    return NextResponse.json({ ok: false, kind: 'unavailable' }, { status: 502 })
  }
}
