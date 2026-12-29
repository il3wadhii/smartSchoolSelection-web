'use client'

import { useSaved } from '@/contexts/SavedContext'
import { useI18n } from '@/i18n/I18nProvider'
import { Heart } from 'lucide-react'

export default function SaveHeart({ id }: { id: number }) {
  const { isSaved, toggleSaved } = useSaved()
  const { t } = useI18n()
  const saved = isSaved(id)
  return (
    <button
      type="button"
      className={`prev-heart ${saved ? 'on' : ''}`}
      aria-label={saved ? t('save.remove') : t('save.add')}
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleSaved(id) }}
    >
      <Heart size={17} fill={saved ? 'currentColor' : 'none'} />
    </button>
  )
}
