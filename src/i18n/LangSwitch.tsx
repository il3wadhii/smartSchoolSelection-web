'use client'

import { useI18n } from './I18nProvider'

// English | العربية switch (markup and styles: .prev-lang in preview/rtl.css).
// Shows nothing at all when Arabic is off (src/i18n/config.ts).
// The group label and the two language names are not translated on purpose:
// each language is always written in its own language.
export default function LangSwitch() {
  const { lang, setLang, enabled } = useI18n()
  if (!enabled) return null
  return (
    <div className="prev-lang" role="group" aria-label="Language / اللغة">
      <button type="button" lang="en" aria-pressed={lang === 'en'} onClick={() => setLang('en')}>English</button>
      <button type="button" lang="ar" aria-pressed={lang === 'ar'} onClick={() => setLang('ar')}>العربية</button>
    </div>
  )
}
