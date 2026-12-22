'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { User, LogOut, Menu, X } from 'lucide-react'
import ThemeToggle from './ThemeToggle'

export default function PrevHeader() {
  const { isAuthenticated, user, logout } = useAuth()
  // narrow screens: the nav links live behind a menu button
  const [menuOpen, setMenuOpen] = useState(false)
  const pathname = usePathname()
  useEffect(() => { setMenuOpen(false) }, [pathname])
  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenuOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])
  const NAV = [
    ['/preview#schools', 'Find schools'],
    ['/preview/map', 'Map'],
    ['/preview/compare', 'Compare'],
    ['/preview/saved', 'Saved'],
    ['/preview/family', 'My family'],
    ['/preview#about', 'About'],
  ] as const

  return (
    <header className="prev-header">
      <div className="prev-c row">
        <Link href="/preview" className="prev-brand" aria-label="Smart School Selection home">
          {/* the S-pencil-book mark, straight on the header bar (no tile): one drawing per palette, same size and place */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="prev-logo-day" src="/mark-day.svg" alt="Smart School Selection logo" width={29} height={46} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="prev-logo-night" src="/mark-night.svg" alt="Smart School Selection logo" width={29} height={46} />
          <span className="wm">Smart School<small>SELECTION</small></span>
        </Link>
        <nav className="prev-nav">
          {NAV.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
        </nav>
        <div className="prev-actions">
          <ThemeToggle />
          {isAuthenticated ? (
            <>
              <Link href="/profile" className="prev-signin">
                <User size={16} /> {user?.name ? user.name.split(' ')[0] : 'Account'}
              </Link>
              <button type="button" onClick={logout} className="btnT prev-signout">
                <LogOut size={15} /> Sign out
              </button>
            </>
          ) : (
            <>
              <Link href="/preview/login" className="prev-signin">Sign in</Link>
              <Link href="/preview/signup" className="btnT">Sign up free</Link>
            </>
          )}
          <button
            type="button"
            className="prev-menubtn"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="prev-mnav"
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
      {menuOpen && (
        <nav id="prev-mnav" className="prev-mnav" aria-label="Menu">
          <div className="prev-c">
            {NAV.map(([href, label]) => (
              <Link key={href} href={href} onClick={() => setMenuOpen(false)}>{label}</Link>
            ))}
            {isAuthenticated ? (
              <Link href="/profile" onClick={() => setMenuOpen(false)} className="acct">
                {user?.name ? user.name.split(' ')[0] : 'Account'}
              </Link>
            ) : (
              <Link href="/preview/login" onClick={() => setMenuOpen(false)} className="acct">Sign in</Link>
            )}
          </div>
        </nav>
      )}
    </header>
  )
}
