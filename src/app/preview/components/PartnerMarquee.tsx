'use client'

import { useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { getImageUrl } from '@/lib/api'
import { useI18n } from '@/i18n/I18nProvider'
import { School } from '@/types'

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase()
}

function Tile({ s }: { s: School }) {
  const src = getImageUrl(s.schoolImgURL)
  return (
    <span className="prev-plogo" title={s.schoolName}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={s.schoolName} width={64} height={64} loading="lazy" decoding="async" />
      ) : (
        <span className="pmono">{initials(s.schoolName)}</span>
      )}
    </span>
  )
}

// Two rows of school logos drifting in opposite directions. Each row is
// rendered twice so the CSS -50% translate loops seamlessly; the second copy
// is hidden from screen readers (aria-hidden) so every school is read once.
// A button pauses the motion (styles in trust.css).
export default function PartnerMarquee({ schools }: { schools: School[] }) {
  const { t } = useI18n()
  const [paused, setPaused] = useState(false)
  if (!schools.length) return null
  const withLogos = schools.filter((s) => s.schoolImgURL)
  const pool = withLogos.length >= 6 ? withLogos : schools
  const half = Math.max(1, Math.ceil(pool.length / 2))
  const rowA = pool.slice(0, half)
  const rowB = pool.slice(half).length ? pool.slice(half) : pool.slice(0, half)
  const cls = `prev-marq${paused ? ' paused' : ''}`

  return (
    <>
      <div className="prev-marqctl">
        <button type="button" className="btnGhost" aria-pressed={paused} onClick={() => setPaused((p) => !p)}>
          {paused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
          {paused ? t('marquee.play') : t('marquee.pause')}
        </button>
      </div>
      <div className={cls}>
        <div className="prev-track l">
          {rowA.map((s, i) => <Tile key={`a${i}`} s={s} />)}
          <span aria-hidden="true" style={{ display: 'contents' }}>
            {rowA.map((s, i) => <Tile key={`a2${i}`} s={s} />)}
          </span>
        </div>
      </div>
      <div className={cls}>
        <div className="prev-track r">
          {rowB.map((s, i) => <Tile key={`b${i}`} s={s} />)}
          <span aria-hidden="true" style={{ display: 'contents' }}>
            {rowB.map((s, i) => <Tile key={`b2${i}`} s={s} />)}
          </span>
        </div>
      </div>
    </>
  )
}
