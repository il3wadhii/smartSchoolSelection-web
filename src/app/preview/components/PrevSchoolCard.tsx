'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { getImageUrl } from '@/lib/api'
import { School } from '@/types'
import { schoolStages, StageKey } from '@/lib/stages'
import { useCompare } from '@/contexts/CompareContext'
import { useI18n } from '@/i18n/I18nProvider'
import SaveHeart from './SaveHeart'
import { Star, Check, ArrowRight, MapPin, Scale } from 'lucide-react'

const STAGE_DOT: Record<StageKey, string> = {
  nur: '#F4961E', kg: '#5DCAA5', pri: '#1F8A78', int: '#3E7CB1', high: '#155E51',
}

// School card, "Night city" design (same as the phone app) in both looks: the
// picture fills the top of the card edge to edge and fades into the card
// colour (navy at night, white by day). Colours come from night.css.
// With no picture, or one that fails to load, the school's initial is shown.
// Text that comes from the database (name, area, curriculum) is often English
// inside an Arabic page: <bdi> isolates it so punctuation and the " · " do not jump sides.
export default function PrevSchoolCard({ s }: { s: School }) {
  const { t } = useI18n()
  const logo = getImageUrl(s.schoolImgURL)
  const [failed, setFailed] = useState(false)
  useEffect(() => setFailed(false), [logo])
  const showPic = !!logo && !failed
  // the stage dots are worked out from the English stored value (educationalStageEn exists only in Arabic responses)
  const stages = schoolStages(s.educationalStageEn ?? s['Educational Stage'])
  const stageLabel: Record<StageKey, string> = {
    nur: t('card.stage.nur'),
    kg: t('card.stage.kg'),
    pri: t('card.stage.pri'),
    int: t('card.stage.int'),
    high: t('card.stage.high'),
  }
  const rating = s.rating && s.rating > 0 ? Number(s.rating).toFixed(1) : null
  const { compareIds, toggleCompare, maxReached } = useCompare()
  const inCompare = compareIds.includes(s.schoolID)

  return (
    <Link href={`/preview/schools/${s.schoolID}`} className="prev-lp">
      <div className={`wm ${showPic ? 'pic' : 'nopic'}`} aria-hidden="true">
        {showPic ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logo!} alt="" width={320} height={320} loading="lazy" decoding="async" onError={() => setFailed(true)} />
        ) : (
          <span className="big">{(s.schoolName || 'S').trim()[0].toUpperCase()}</span>
        )}
      </div>

      {/* Compare (styled in night.css, both looks) */}
      <button
        type="button"
        className={`prev-cmpbtn ${inCompare ? 'on' : ''}`}
        aria-pressed={inCompare}
        aria-label={inCompare ? t('card.compare.remove') : t('card.compare.add')}
        title={inCompare ? t('card.compare.remove') : maxReached ? t('card.compare.max') : t('card.compare.add')}
        disabled={!inCompare && maxReached}
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleCompare(s.schoolID) }}
      >
        <Scale size={17} />
      </button>
      <SaveHeart id={s.schoolID} />
      <div className="top">
        {rating && <span className="rateB"><Star size={12} fill="currentColor" /> {rating}</span>}
        {s.seatsPublished && <span className="seatB"><Check size={12} /> {t('card.seats')}</span>}
      </div>

      <div className="base">
        <div className="bar" />
        <h3 className="nm"><bdi>{s.schoolName}</bdi></h3>
        <div className="meta"><MapPin size={13} /> <bdi>{s.Area}</bdi>{s.system ? <>{' · '}<bdi>{s.system}</bdi></> : ''}</div>
        {stages.length > 0 && (
          <div className="chips">
            {stages.map((k) => (
              <span key={k} className="tg"><i className={`sd-${k}`} style={{ background: STAGE_DOT[k] }} />{stageLabel[k]}</span>
            ))}
          </div>
        )}
        <span className="view">{t('card.view')} <ArrowRight size={15} /></span>
      </div>
    </Link>
  )
}
