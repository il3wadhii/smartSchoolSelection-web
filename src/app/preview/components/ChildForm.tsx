'use client'

import { Fragment, useId, useState } from 'react'
import { ChildPayload, ServerChild } from '@/lib/childrenApi'
import { useI18n } from '@/i18n/I18nProvider'
import { GRADE_ORDER } from '../lib/cost'
import { MONTH_NAMES, joinBirth, splitBirth, yearLabel, yearOptions } from '../lib/children'
import '../children.css'

// Add / edit one child: optional nickname, birth month + year, suggested grade
// (from the API) and the parent's own grade choice. Nothing here goes in a URL.

interface Props {
  child: ServerChild | null // null = new child
  academicYear: string
  gradeRuleConfirmed: boolean
  /** resolves to an error message, or null when saved */
  onSave: (payload: ChildPayload) => Promise<string | null>
  onCancel: () => void
}

// Renders "text <tag>inner</tag> text": the translator keeps one whole sentence, the tag marks the styled part.
function rich(s: string, tags: Record<string, (inner: string) => React.ReactNode>): React.ReactNode[] {
  const out: React.ReactNode[] = []
  const re = /<(\w+)>(.*?)<\/\1>/g
  let last = 0
  let i = 0
  let m: RegExpExecArray | null
  while ((m = re.exec(s))) {
    if (m.index > last) out.push(s.slice(last, m.index))
    const f = tags[m[1]]
    out.push(<Fragment key={i++}>{f ? f(m[2]) : m[2]}</Fragment>)
    last = m.index + m[0].length
  }
  if (last < s.length) out.push(s.slice(last))
  return out
}

export default function ChildForm({ child, academicYear, gradeRuleConfirmed, onSave, onCancel }: Props) {
  const { t } = useI18n()
  const uid = useId()
  const isNew = child === null
  const init = splitBirth(child?.birthMonth ?? null)
  const [nick, setNick] = useState(child?.nickname ?? '')
  const [month, setMonth] = useState(init.month)
  const [year, setYear] = useState(init.year)
  const [override, setOverride] = useState<string | null>(child?.extras?.gradeOverride || null)
  const [pickOpen, setPickOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  const bm = joinBirth(year, month)
  // the API computes the suggestion; only trust it while the birth month is the saved one
  const suggested = child && bm && bm === child.birthMonth ? child.suggestedGrade : null
  const ids = { nick: `${uid}-nick`, month: `${uid}-month`, year: `${uid}-year` }
  const forYear = academicYear || t('child.nextYear')

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (busy) return
    if (!!month !== !!year) { setErr(t('child.errMonthYear')); return }
    setErr('')
    const nickname = nick.trim()
    const extras = { ...(child?.extras || {}) }
    if (override) extras.gradeOverride = override
    else delete extras.gradeOverride
    const payload: ChildPayload = isNew
      ? {
          ...(nickname ? { nickname } : {}),
          ...(bm ? { birthMonth: bm } : {}),
          ...(Object.keys(extras).length ? { extras } : {}),
        }
      : { nickname: nickname || null, birthMonth: bm, extras }
    setBusy(true)
    const msg = await onSave(payload) // msg comes from the children API layer: left as received
    setBusy(false)
    if (msg) setErr(msg)
  }

  return (
    <form className="prev-card prev-ch" onSubmit={submit} aria-labelledby={`${uid}-h`} noValidate>
      <h2 className="prev-ch-h" id={`${uid}-h`}>{isNew ? t('child.addTitle') : t('child.editTitle')}</h2>

      <div className="prev-ch-field">
        <label htmlFor={ids.nick}>{rich(t('child.nickname'), { m: (c) => <span style={{ color: 'var(--muted)', fontWeight: 600 }}>{c}</span> })}</label>
        <input id={ids.nick} name="childNickname" className="prev-input" value={nick} maxLength={20}
          onChange={(e) => setNick(e.target.value)} placeholder={t('child.nicknamePlaceholder')} autoComplete="off" spellCheck={false} aria-describedby={`${ids.nick}-h`} />
        <p className="prev-ch-hint" id={`${ids.nick}-h`}>{t('child.nicknameHint')}</p>
      </div>

      <fieldset className="prev-ch-field">
        <legend>{t('child.birthLegend')}</legend>
        <div className="prev-ch-row2">
          <div>
            <label htmlFor={ids.month} className="sr-only" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>{t('child.birthMonth')}</label>
            <select id={ids.month} name="birthMonth" className="prev-select" value={month} onChange={(e) => setMonth(e.target.value)} autoComplete="off" aria-describedby={`${uid}-bh`}>
              <option value="">{t('child.monthOption')}</option>
              {MONTH_NAMES.map((m, i) => <option key={m} value={String(i + 1)}>{m}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor={ids.year} className="sr-only" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>{t('child.birthYear')}</label>
            <select id={ids.year} name="birthYear" className="prev-select" value={year} onChange={(e) => setYear(e.target.value)} autoComplete="off" aria-describedby={`${uid}-bh`}>
              <option value="">{t('child.yearOption')}</option>
              {yearOptions(year).map((y) => <option key={y} value={y}>{yearLabel(y)}</option>)}
            </select>
          </div>
        </div>
        <p className="prev-ch-hint" id={`${uid}-bh`}>{t('child.birthHint')}</p>
      </fieldset>

      <div className="prev-ch-field" aria-live="polite">
        <div className="prev-ch-sug">
          <span>
            {override
              ? <>{rich(t('child.yourChoiceFor', { grade: override, year: forYear }), { b: (c) => <b>{c}</b> })}</>
              : suggested
                ? <>{rich(t('child.suggestedFor', { grade: suggested, year: forYear }), { b: (c) => <b>{c}</b> })}{!gradeRuleConfirmed && <> <span className="prev-est">{t('child.estimate')}</span></>}</>
                : bm
                  ? <>{t('child.suggestLater')}</>
                  : <>{t('child.suggestPrompt')}</>}
          </span>
          <button type="button" className="prev-ch-ghost" aria-expanded={pickOpen} aria-controls={`${uid}-grades`} onClick={() => setPickOpen((o) => !o)}>{t('child.change')}</button>
        </div>
        {suggested && !override && (
          <p className="prev-ch-sug-note">
            {gradeRuleConfirmed ? t('child.basedOn') : t('child.basedOnEstimate')}
          </p>
        )}
        {pickOpen && (
          <div id={`${uid}-grades`}>
            <p className="prev-ch-chips-label" id={`${uid}-gl`}>{t('child.yourChoice')}</p>
            <div className="prev-ch-chips" role="group" aria-labelledby={`${uid}-gl`}>
              {GRADE_ORDER.map((g) => (
                <button key={g} type="button" className={`prev-chip sm${g === override ? ' on' : ''}`} aria-pressed={g === override}
                  onClick={() => setOverride(g === override ? null : g)}>{g}</button>
              ))}
            </div>
            {override && <div className="prev-ch-actions" style={{ marginTop: 10 }}><button type="button" className="prev-ch-ghost" onClick={() => setOverride(null)}>{t('child.useSuggestion')}</button></div>}
          </div>
        )}
      </div>

      {err && <p className="prev-ch-err" role="alert">{err}</p>}

      <div className="prev-ch-actions">
        <button type="submit" className="btnT" disabled={busy}>{busy ? t('child.saving') : t('child.save')}</button>
        <button type="button" className="prev-ch-ghost" onClick={onCancel} disabled={busy}>{t('child.cancel')}</button>
      </div>
      <p className="prev-ch-consent">{t('child.consent')}</p>
    </form>
  )
}
