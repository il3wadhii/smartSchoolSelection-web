'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { useI18n } from '@/i18n/I18nProvider'
import LangSwitch from '@/i18n/LangSwitch'
import { User, LogOut, Menu, X } from 'lucide-react'
import ThemeToggle from './ThemeToggle'

export default function PrevHeader() {
  const { isAuthenticated, user, logout } = useAuth()
  const { t } = useI18n()
  // narrow screens: the nav links live behind a menu button (<=1200px); on phones and small
  // tablets (<=860px) Sign in / Sign up / Account / Sign out live there too (glass.css, "Header fit")
  const [menuOpen, setMenuOpen] = useState(false)
  const menuBtnRef = useRef<HTMLButtonElement>(null)
  // closing the menu from inside it (Escape, a link, Sign out) puts the keyboard focus back on the menu button,
  // so it does not fall to the top of the page when the focused link disappears
  const closeMenu = useCallback(() => {
    setMenuOpen(false)
    menuBtnRef.current?.focus()
  }, [])
  const pathname = usePathname()
  useEffect(() => { setMenuOpen(false) }, [pathname])
  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') closeMenu() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen, closeMenu])
  const NAV = [
    ['/preview#schools', t('header.nav.find')],
    ['/preview/map', t('header.nav.map')],
    ['/preview/compare', t('header.nav.compare')],
    ['/preview/saved', t('header.nav.saved')],
    ['/preview/family', t('header.nav.family')],
  ] as const
  // "Account · Ahmad" (first name only); just "Account" when the name is not known
  const firstName = user?.name ? user.name.split(' ')[0] : ''
  const accountLabel = firstName ? <>{t('header.account')} · <bdi>{firstName}</bdi></> : t('header.account')

  return (
    <header className="prev-header">
      <div className="prev-c row">
        <Link href="/preview" className="prev-brand" aria-label={t('header.brandHome')}>
          {/* the S-pencil-book mark, straight on the header bar (no tile): one drawing per palette, same size and place */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="prev-logo-day" src="/mark-day.svg" alt={t('header.logoAlt')} width={29} height={46} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="prev-logo-night" src="/mark-night.svg" alt={t('header.logoAlt')} width={29} height={46} />
          <span className="wm">Smart School<small>SELECTION</small></span>
        </Link>
        <nav className="prev-nav">
          {NAV.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
        </nav>
        <div className="prev-actions">
          <LangSwitch />
          <ThemeToggle />
          {isAuthenticated ? (
            <>
              <Link href="/profile" className="prev-signin">
                <User size={16} /> <span className="prev-signin-nm">{accountLabel}</span>
              </Link>
              <button type="button" onClick={logout} className="btnT prev-signout">
                <LogOut size={15} /> {t('header.signOut')}
              </button>
            </>
          ) : (
            <>
              <Link href="/preview/login" className="prev-signin">{t('header.signIn')}</Link>
              <Link href="/preview/signup" className="btnT prev-signup">{t('header.signUp')}</Link>
            </>
          )}
          <button
            ref={menuBtnRef}
            type="button"
            className="prev-menubtn"
            aria-label={menuOpen ? t('header.menu.close') : t('header.menu.open')}
            aria-expanded={menuOpen}
            aria-controls="prev-mnav"
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
      {menuOpen && (
        <nav id="prev-mnav" className="prev-mnav" aria-label={t('header.menu.label')}>
          <div className="prev-c">
            {NAV.map(([href, label]) => (
              <Link key={href} href={href} onClick={closeMenu}>{label}</Link>
            ))}
            {isAuthenticated ? (
              <>
                <Link href="/profile" onClick={closeMenu} className="acct">
                  {accountLabel}
                </Link>
                {/* shown only <=860px (glass.css), where the header's Sign out button gives way to the menu button */}
                <button type="button" className="acct-out" onClick={() => { closeMenu(); logout() }}>
                  {t('header.signOut')}
                </button>
              </>
            ) : (
              <>
                <Link href="/preview/login" onClick={closeMenu} className="acct">{t('header.signIn')}</Link>
                <Link href="/preview/signup" onClick={closeMenu} className="acct-up">{t('header.signUp')}</Link>
              </>
            )}
          </div>
        </nav>
      )}
    </header>
  )
}
