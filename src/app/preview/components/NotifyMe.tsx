'use client'

import { useId, useState } from 'react'
import { Bell, BellRing } from 'lucide-react'
import { ChildrenState, gradeOf, isOverride, nameOf } from '../lib/children'
import { normGrade, useSeatAlerts } from '../lib/seatAlerts'
import { useI18n } from '@/i18n/I18nProvider'
import '../children.css'

// "Notify me" for one grade row on the Fees tab. If one or more of the parent's
// children are in that grade, offer to tie the alert to a child:
//   one match  → "Notify me for: [Sara · KG2]"   several → radio list
// otherwise (or "Just the grade") it behaves exactly as before.
// A child's grade is an ESTIMATE until the grade rule is confirmed by the API,
// unless the parent chose the grade themselves; we say so before saving.

interface Props {
  schoolID: number
  grade: string
  seatAlerts: ReturnType<typeof useSeatAlerts>
  kids: ChildrenState
}

export default function NotifyMe({ schoolID, grade, seatAlerts, kids }: Props) {
  const { t } = useI18n()
  const uid = useId()
  const g = normGrade(grade)
  const active = seatAlerts.find(schoolID, grade)
  const on = !!active
  const busy = seatAlerts.busy === `${schoolID}:${grade}`
  const matches = g ? kids.children.filter((c) => gradeOf(c) === g) : []
  const [open, setOpen] = useState(false)
  const [pick, setPick] = useState('')

  if (!g) return null

  // estimated = the API has not confirmed the grade rule and the parent did not pick this grade
  const estimated = (c: (typeof matches)[number]) => !kids.gradeRuleConfirmed && !isOverride(c)
  const anyEstimate = matches.some(estimated)

  // name the child on an active alert when it carries a childID that matches one of ours
  const alertChild = active?.childID != null ? kids.children.find((c) => c.childID === active.childID) : undefined
  const stopLabel = alertChild
    ? t('notify.stopChild', { grade: g, child: nameOf(alertChild, kids.children) })
    : t('notify.stop', { grade: g })
  const startLabel = anyEstimate ? t('notify.startEstimate', { grade: g }) : t('notify.start', { grade: g })

  const press = () => {
    if (on || matches.length === 0) { seatAlerts.toggle(schoolID, grade); return }
    setPick(String(matches[0].childID))
    setOpen((o) => !o)
  }
  const turnOn = async (childID?: number) => {
    setOpen(false)
    await seatAlerts.toggle(schoolID, grade, childID)
  }
  const est = (c: (typeof matches)[number]) => (estimated(c) ? <span className="prev-est"> {t('notify.estimate')}</span> : null)

  return (
    <>
      <button type="button" className={`prev-notify${on ? ' on' : ''}`} aria-pressed={on} disabled={busy}
        aria-expanded={matches.length > 0 && !on ? open : undefined}
        aria-label={on ? stopLabel : startLabel}
        onClick={press}>
        {on ? <BellRing size={14} /> : <Bell size={14} />}{on ? t('notify.on') : anyEstimate ? t('notify.buttonEstimate') : t('notify.button')}
      </button>

      {open && !on && matches.length > 0 && (
        <div className="prev-ch-notify" role="group" aria-labelledby={`${uid}-l`}>
          <span className="lbl" id={`${uid}-l`}>{t('notify.for')}</span>
          {matches.length === 1 ? (
            <>
              <button type="button" className="go" disabled={busy} onClick={() => turnOn(matches[0].childID)}>
                {t('notify.childGrade', { name: nameOf(matches[0], kids.children), grade: g })}{est(matches[0])}
              </button>
              <button type="button" disabled={busy} onClick={() => turnOn()}>{t('notify.justGrade', { grade: g })}</button>
            </>
          ) : (
            <>
              {matches.map((c) => (
                <label key={c.childID} className="prev-ch-radio">
                  <input type="radio" name={`${uid}-who`} value={String(c.childID)} checked={pick === String(c.childID)} onChange={() => setPick(String(c.childID))} />
                  {t('notify.childGrade', { name: nameOf(c, kids.children), grade: g })}{est(c)}
                </label>
              ))}
              <label className="prev-ch-radio">
                <input type="radio" name={`${uid}-who`} value="" checked={pick === ''} onChange={() => setPick('')} />
                {t('notify.justGradeNoChild', { grade: g })}
              </label>
              <button type="button" className="go" disabled={busy} onClick={() => turnOn(pick ? Number(pick) : undefined)}>{t('notify.confirm')}</button>
            </>
          )}
          <button type="button" onClick={() => setOpen(false)}>{t('notify.cancel')}</button>
        </div>
      )}
    </>
  )
}
