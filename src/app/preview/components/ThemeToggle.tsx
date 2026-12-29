'use client'

import { useEffect, useState } from 'react'
import { Sun, Moon } from 'lucide-react'
import { useI18n } from '@/i18n/I18nProvider'
import { Look, readLook, applyLook, onLook } from '../lib/look'

// Day / Night switch in the header. Keeps the choice for this browser.
export default function ThemeToggle() {
  const { t } = useI18n()
  const [look, setLook] = useState<Look>('night')
  useEffect(() => { setLook(readLook()); return onLook(setLook) }, [])
  const next: Look = look === 'day' ? 'night' : 'day'
  const label = next === 'day' ? t('theme.toDay') : t('theme.toNight')
  return (
    <button
      type="button"
      className="prev-theme"
      onClick={() => { setLook(next); applyLook(next) }}
      aria-label={label}
      title={label}
      data-look={look}
    >
      <span className="knob" aria-hidden="true">{look === 'day' ? <Sun size={14} /> : <Moon size={14} />}</span>
      <span className="lbl">{look === 'day' ? t('theme.day') : t('theme.night')}</span>
    </button>
  )
}
