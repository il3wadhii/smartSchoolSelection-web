'use client'

import Link from 'next/link'
import { useI18n } from '@/i18n/I18nProvider'

// Social icons removed: their links were "#" placeholders. Add them back only with real addresses.
export default function PrevFooter() {
  const { t } = useI18n()
  return (
    <footer className="prev-footer">
      <div className="prev-c frow">
        <Link href="/preview" className="prev-brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="prev-logo-day" src="/mark-day.svg" alt={t('header.logoAlt')} width={22} height={34} loading="lazy" style={{ height: 34, width: 22 }} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="prev-logo-night" src="/mark-night.svg" alt={t('header.logoAlt')} width={22} height={34} loading="lazy" style={{ height: 34, width: 22 }} />
          <span className="wm" style={{ fontSize: 15 }}>Smart School Selection</span>
        </Link>
        <span className="muted">{t('footer.copyright')}</span>
        <nav className="prev-flinks" aria-label={t('footer.nav')}>
          <Link href="/preview/privacy">{t('footer.privacy')}</Link>
          <Link href="/preview/terms">{t('footer.terms')}</Link>
          <Link href="/preview/cookies">{t('footer.cookies')}</Link>
          <Link href="/preview/privacy#contact">{t('footer.contact')}</Link>
        </nav>
      </div>
    </footer>
  )
}
