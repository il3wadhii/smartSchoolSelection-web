'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { usePathname } from 'next/navigation'
import { ARABIC_ENABLED } from './config'
import { en } from './en'
import { ar } from './ar'
import {
  Lang, Vars, LANG_KEY, pickLang, dirOf, translate, searchWithLang, formatNumber, formatDate,
} from '@/lib/i18n'

export interface I18n {
  lang: Lang
  dir: 'ltr' | 'rtl'
  /** false when the one setting (src/i18n/config.ts) has Arabic off */
  enabled: boolean
  t: (key: string, vars?: Vars) => string
  /** number with Western digits, e.g. n(1200, { minimumFractionDigits: 3 }) */
  n: (v: number | null | undefined, opts?: Intl.NumberFormatOptions) => string
  /** date with Western digits */
  d: (v: Date | string | number | null | undefined, opts?: Intl.DateTimeFormatOptions) => string
  setLang: (l: Lang) => void
}

const make = (lang: Lang, setLang: (l: Lang) => void): I18n => ({
  lang,
  dir: dirOf(lang),
  enabled: ARABIC_ENABLED,
  t: (key, vars) => translate(en, ar, lang, key, vars),
  n: (v, opts) => formatNumber(v, lang, opts),
  d: (v, opts) => formatDate(v, lang, opts),
  setLang,
})

// Without a provider (tests, stray usage) everything is English.
const Ctx = createContext<I18n>(make('en', () => {}))
export const useI18n = () => useContext(Ctx)

/** lang + dir on <html> and on the .prev wrapper (rtl.css is scoped to .prev[dir="rtl"]). */
function apply(lang: Lang) {
  const dir = dirOf(lang)
  for (const el of [document.documentElement, document.querySelector('.prev')]) {
    if (el) { el.setAttribute('lang', lang); el.setAttribute('dir', dir) }
  }
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  // Server and first client render are English (same markup); the saved choice is read after mount.
  const [lang, setLangState] = useState<Lang>('en')
  const [ready, setReady] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    let query: string | null = null
    let stored: string | null = null
    try { query = new URLSearchParams(window.location.search).get('lang') } catch {}
    try { stored = localStorage.getItem(LANG_KEY) } catch {}
    const l = pickLang({ enabled: ARABIC_ENABLED, query, stored })
    // a ?lang= link is remembered, like ?theme= (only when Arabic is on)
    if (ARABIC_ENABLED && (query === 'ar' || query === 'en')) { try { localStorage.setItem(LANG_KEY, query) } catch {} }
    setLangState(l)
    setReady(true)
  }, [])

  // also after client-side navigation (the .prev wrapper may mount later)
  useEffect(() => { if (ready) apply(lang) }, [ready, lang, pathname])

  const setLang = useCallback((next: Lang) => {
    const l: Lang = ARABIC_ENABLED ? next : 'en'
    setLangState(l)
    try { localStorage.setItem(LANG_KEY, l) } catch {}
    // URL state: only ?lang= changes; filters, tab and hash stay
    try {
      const url = `${window.location.pathname}${searchWithLang(window.location.search, l)}${window.location.hash}`
      if (url !== `${window.location.pathname}${window.location.search}${window.location.hash}`) {
        window.history.replaceState(window.history.state, '', url)
      }
    } catch {}
  }, [])

  const value = useMemo(() => make(lang, setLang), [lang, setLang])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
