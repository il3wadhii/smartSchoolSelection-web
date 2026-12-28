import { NextResponse } from 'next/server'
import { apiBase, clientIpHeader } from '@/lib/accessGate'

// Browser -> this route -> API (server to server). Always answers { ok, message }.
// 200 and 429 both mean "thanks" (the API gives the same neutral text on purpose).
export async function POST(request: Request) {
  let body: { name?: unknown; email?: unknown; website?: unknown } = {}
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ ok: false, kind: 'invalid' }, { status: 400 })
  }
  const name = typeof body.name === 'string' ? body.name : ''
  const email = typeof body.email === 'string' ? body.email : ''
  const website = typeof body.website === 'string' ? body.website : '' // hidden trap field, passed on as is

  try {
    const res = await fetch(`${apiBase()}/api/access/request-access`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...clientIpHeader(request.headers) },
      body: JSON.stringify({ name, email, website }),
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    })
    if (res.status === 200 || res.status === 429) {
      return NextResponse.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } })
    }
    if (res.status === 400) {
      return NextResponse.json({ ok: false, kind: 'invalid' }, { status: 400 })
    }
    return NextResponse.json({ ok: false, kind: 'unavailable' }, { status: 502 })
  } catch {
    return NextResponse.json({ ok: false, kind: 'unavailable' }, { status: 502 })
  }
}
