'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Map as MapIcon, Scale, Heart } from 'lucide-react'
import { useI18n } from '@/i18n/I18nProvider'

const TABS = [
  { href: '/preview', labelKey: 'tabbar.home', icon: Home, exact: true },
  { href: '/preview/map', labelKey: 'tabbar.map', icon: MapIcon },
  { href: '/preview/compare', labelKey: 'tabbar.compare', icon: Scale },
  { href: '/preview/saved', labelKey: 'tabbar.saved', icon: Heart },
]

// Mobile-only bottom navigation for the educational /preview site (the desktop
// top-nav is hidden on small screens). Hidden at lg+ via CSS.
export default function PrevTabBar() {
  const { t } = useI18n()
  const pathname = usePathname()
  return (
    <nav className="prev-tabbar" aria-label={t('tabbar.primary')}>
      {TABS.map((tab) => {
        const active = tab.exact ? pathname === tab.href : pathname === tab.href || pathname?.startsWith(tab.href + '/')
        return (
          <Link key={tab.href} href={tab.href} className={`prev-tab ${active ? 'on' : ''}`}>
            <tab.icon size={20} />
            <span>{t(tab.labelKey)}</span>
          </Link>
        )
      })}
    </nav>
  )
}
