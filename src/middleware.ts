import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { ACCESS_COOKIE, checkAccess } from '@/lib/accessGate'

// Pages that require a logged-in user. Browsing (/ and /schools/*) is public.
const PROTECTED_PREFIXES = ['/profile', '/my-reviews', '/compare']

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // 1. "Coming soon" gate (parents' website only; the API says whether it is on).
  //    Fails closed: if the API cannot answer, the visitor sees the gate page.
  const status = await checkAccess(request.cookies.get(ACCESS_COOKIE)?.value)
  const letIn = status ? status.letIn : false
  const isSoonLink = pathname === '/preview/soon' || pathname.startsWith('/preview/soon/')

  if (!letIn || isSoonLink) {
    // /preview/soon is the old link in the code e-mail: code step of the gate page if not in
    // (#code is kept in the redirect), site if already in. The mail now links to /gate#code directly.
    const target = new URL(letIn ? '/preview' : isSoonLink ? '/gate#code' : '/gate', request.url)
    const res = NextResponse.redirect(target)
    res.headers.set('Cache-Control', 'no-store')
    return res
  }

  // 2. Pages that need a signed-in parent.
  if (PROTECTED_PREFIXES.some((p) => pathname.startsWith(p))) {
    const token = request.cookies.get('user_token')

    if (!token || token.value.split('.').length !== 3) {
      const loginUrl = new URL('/login', request.url)
      loginUrl.searchParams.set('next', pathname)
      return NextResponse.redirect(loginUrl)
    }
  }

  return NextResponse.next()
}

// Every page of the parents' site (/, /preview/*, the root pages). Left alone:
// /api and /uploads (proxied to the API: the phone app, portal and admin use them),
// /_next, /gate (the gate page and its two form routes), and any file with a dot
// (images, fonts, favicon, robots.txt, /gate/*.jpg).
export const config = {
  matcher: ['/((?!api/|uploads/|_next/|gate(?:/|$)|.*\\..*).*)'],
}
