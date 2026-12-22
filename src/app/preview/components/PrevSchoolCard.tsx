'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { getImageUrl } from '@/lib/api'
import { School } from '@/types'
import { schoolStages, STAGE_LABEL, StageKey } from '@/lib/stages'
import { useCompare } from '@/contexts/CompareContext'
import SaveHeart from './SaveHeart'
import { Star, Check, ArrowRight, MapPin, Scale } from 'lucide-react'

const STAGE_DOT: Record<StageKey, string> = {
  nur: '#F4961E', kg: '#5DCAA5', pri: '#1F8A78', int: '#3E7CB1', high: '#155E51',
}

// School card, "Night city" design (same as the phone app) in both looks: the
// picture fills the top of the card edge to edge and fades into the card
// colour (navy at night, white by day). Colours come from night.css.
// With no picture, or one that fails to load, the school's initial is shown.
export default function PrevSchoolCard({ s }: { s: School }) {
  const logo = getImageUrl(s.schoolImgURL)
  const [failed, setFailed] = useState(false)
  useEffect(() => setFailed(false), [logo])
  const showPic = !!logo && !failed
  const stages = schoolStages(s['Educational Stage'])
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
        aria-label={inCompare ? 'Remove from compare' : 'Add to compare'}
        title={inCompare ? 'Remove from compare' : maxReached ? 'You can compare up to 4 schools' : 'Add to compare'}
        disabled={!inCompare && maxReached}
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleCompare(s.schoolID) }}
      >
        <Scale size={17} />
      </button>
      <SaveHeart id={s.schoolID} />
      <div className="top">
        {rating && <span className="rateB"><Star size={12} fill="currentColor" /> {rating}</span>}
        {s.seatsPublished && <span className="seatB"><Check size={12} /> Seats</span>}
      </div>

      <div className="base">
        <div className="bar" />
        <h3 className="nm">{s.schoolName}</h3>
        <div className="meta"><MapPin size={13} /> {s.Area}{s.system ? ` · ${s.system}` : ''}</div>
        {stages.length > 0 && (
          <div className="chips">
            {stages.map((k) => (
              <span key={k} className="tg"><i className={`sd-${k}`} style={{ background: STAGE_DOT[k] }} />{STAGE_LABEL[k]}</span>
            ))}
          </div>
        )}
        <span className="view">View school <ArrowRight size={15} /></span>
      </div>
    </Link>
  )
}
