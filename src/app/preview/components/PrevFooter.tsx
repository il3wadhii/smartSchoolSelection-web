import Link from 'next/link'

// Social icons removed: their links were "#" placeholders. Add them back only with real addresses.
export default function PrevFooter() {
  return (
    <footer className="prev-footer">
      <div className="prev-c frow">
        <Link href="/preview" className="prev-brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="prev-logo-day" src="/mark-day.svg" alt="Smart School Selection logo" width={22} height={34} loading="lazy" style={{ height: 34, width: 22 }} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="prev-logo-night" src="/mark-night.svg" alt="Smart School Selection logo" width={22} height={34} loading="lazy" style={{ height: 34, width: 22 }} />
          <span className="wm" style={{ fontSize: 15 }}>Smart School Selection</span>
        </Link>
        <span className="muted">© 2026 Smart School Selection · Kuwait</span>
        <nav className="prev-flinks" aria-label="Legal and contact">
          <Link href="/preview/privacy">Privacy</Link>
          <Link href="/preview/terms">Terms</Link>
          <Link href="/preview/cookies">Cookies</Link>
          <Link href="/preview/privacy#contact">Contact</Link>
        </nav>
      </div>
    </footer>
  )
}
