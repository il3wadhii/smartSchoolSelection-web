import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { ACCESS_COOKIE, checkAccess } from '@/lib/accessGate'
import GateClient from './GateClient'

// Always checked fresh: whoever is let in (or the gate is off) goes on to the site.
export const dynamic = 'force-dynamic'

export default async function GatePage() {
  const cookie = (await cookies()).get(ACCESS_COOKIE)?.value
  const status = await checkAccess(cookie)
  if (status?.letIn) redirect('/preview')
  return <GateClient />
}
