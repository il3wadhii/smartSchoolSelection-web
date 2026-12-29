'use client'

import { useI18n } from '@/i18n/I18nProvider'

// "Skip to main content" link (first focusable item on every preview page).
export default function PrevSkip() {
  const { t } = useI18n()
  return <a href="#main" className="prev-skip">{t('header.skip')}</a>
}
