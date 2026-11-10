'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { ImportItem } from '@/lib/childrenApi'
import { Child, GRADE_ORDER, normalizeGrade } from '../lib/cost'
import { MONTH_NAMES, joinBirth, yearLabel, yearOptions } from '../lib/children'
import { sanitizeOn } from '../lib/family'
import '../children.css'

// "We found N children saved on this device. Add them to your account?"
// Old names are NOT imported by default: the parent types a nickname per child.

interface Props {
  device: Child[]
  /** how many more children the account can take */
  room: number
  /** the most children one account can hold */
  max: number
  /** resolves to a message for the parent (success or error) */
  onImport: (items: ImportItem[]) => Promise<{ ok: boolean; message: string }>
  onSnooze: () => void
  /** forget the children saved on this device (the parent confirmed) */
  onDelete: () => void
}

interface Entry { nick: string; month: string; year: string }
const EMPTY: Entry = { nick: '', month: '', year: '' }
const nf = new Intl.NumberFormat('en-GB')

export default function ImportDeviceChildren({ device, room, max, onImport, onSnooze, onDelete }: Props) {
  const uid = useId()
  const list = device.slice(0, Math.max(room, 0))
  const [step, setStep] = useState<'ask' | 'form'>('ask')
  // keyed by the device child's id, so the list can change under us (other tab) without a crash
  const [entries, setEntries] = useState<Record<string, Entry>>({})
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [confirmDel, setConfirmDel] = useState(false)
  const keepRef = useRef<HTMLButtonElement>(null)
  const years = yearOptions()
  const entryOf = (id: string): Entry => entries[id] ?? EMPTY
  const set = (id: string, patch: Partial<Entry>) => setEntries((p) => ({ ...p, [id]: { ...(p[id] ?? EMPTY), ...patch } }))

  useEffect(() => { if (confirmDel) keepRef.current?.focus() }, [confirmDel])

  const n = device.length
  const intro = `We found ${nf.format(n)} ${n === 1 ? 'child' : 'children'} saved on this device. Add ${n === 1 ? 'it' : 'them'} to your account?`
  const limit = n > room && room > 0
    ? `An account can hold up to ${nf.format(max)} children, so only ${nf.format(room)} of these can be added now. The rest stay on this device.`
    : `An account can hold up to ${nf.format(max)} children.`

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (busy) return
    if (list.some((c) => { const en = entryOf(c.id); return !!en.month !== !!en.year })) { setErr('For each child, choose both month and year, or leave both empty.'); return }
    setErr(''); setBusy(true)
    const items: ImportItem[] = list.map((c) => {
      const en = entryOf(c.id)
      const nickname = en.nick.trim()
      const bm = joinBirth(en.year, en.month)
      const g = normalizeGrade(c.grade)
      const extras: NonNullable<ImportItem['extras']> = {}
      if (!bm && GRADE_ORDER.includes(g)) extras.gradeOverride = g // no birth month: keep the grade already chosen
      // only extraFeeID keys with true/false reach the API; old label keys are dropped
      const on = sanitizeOn(c.on)
      if (Object.keys(on).length) extras.on = on
      return {
        clientKey: c.id,
        ...(nickname ? { nickname } : {}),
        ...(bm ? { birthMonth: bm } : {}),
        ...(c.schoolID != null ? { targetSchoolID: c.schoolID } : {}),
        ...(Object.keys(extras).length ? { extras } : {}),
      }
    })
    const r = await onImport(items)
    setBusy(false)
    if (!r.ok) setErr(r.message)
  }

  const deleteBlock = confirmDel && (
    <div className="prev-ch-confirm" role="alert">
      <p>Delete {nf.format(n)} {n === 1 ? 'child' : 'children'} saved on this device? This cannot be undone. Nothing on your account changes.</p>
      <div className="prev-ch-actions" style={{ marginTop: 10 }}>
        <button type="button" className="prev-ch-danger" onClick={() => { setConfirmDel(false); onDelete() }}>Delete</button>
        <button type="button" className="prev-ch-ghost" ref={keepRef} onClick={() => setConfirmDel(false)}>Keep</button>
      </div>
    </div>
  )

  const deleteBtn = (
    <button type="button" className="prev-ch-ghost" aria-expanded={confirmDel} disabled={busy} onClick={() => setConfirmDel(true)}>Delete from this device</button>
  )

  if (room <= 0) {
    return (
      <div className="prev-card prev-ch prev-ch-import" role="note">
        <p>{intro} Your account already has the most children it can hold ({nf.format(max)}), so remove one first.</p>
        <div className="prev-ch-actions">
          <button type="button" className="prev-ch-ghost" onClick={onSnooze}>Not now</button>
          {deleteBtn}
        </div>
        {deleteBlock}
      </div>
    )
  }

  return (
    <div className="prev-card prev-ch prev-ch-import">
      <p id={`${uid}-t`}>{intro}</p>
      <p className="prev-ch-hint">{limit}</p>
      {step === 'ask' ? (
        <>
          <div className="prev-ch-actions">
            <button type="button" className="btnT" onClick={() => setStep('form')}>Add to account</button>
            <button type="button" className="prev-ch-ghost" onClick={onSnooze}>Not now</button>
            {deleteBtn}
          </div>
          {deleteBlock}
        </>
      ) : (
        <form onSubmit={submit} aria-labelledby={`${uid}-t`} noValidate>
          <p className="prev-ch-hint" style={{ marginTop: 0 }}>Old names are not copied. Give each child a nickname if you like, and a birth month and year for a suggested grade. We only keep month and year.</p>
          {list.map((c, i) => {
            const en = entryOf(c.id)
            return (
              <fieldset key={c.id} className="prev-ch-import-kid prev-ch-field" style={{ marginBottom: 0 }}>
                <legend>{`Child ${i + 1} · ${c.grade || 'no grade'}`}</legend>
                <label htmlFor={`${uid}-n${i}`}>Nickname <span style={{ color: 'var(--muted)', fontWeight: 600 }}>(optional)</span></label>
                <input id={`${uid}-n${i}`} name={`importNick${i}`} className="prev-input" value={en.nick} maxLength={20}
                  onChange={(e) => set(c.id, { nick: e.target.value })} placeholder="A first name or nickname…" autoComplete="off" spellCheck={false} />
                <div className="prev-ch-row2" style={{ marginTop: 10 }}>
                  <div>
                    <label htmlFor={`${uid}-m${i}`}>Birth month</label>
                    <select id={`${uid}-m${i}`} name={`importMonth${i}`} className="prev-select" value={en.month} onChange={(e) => set(c.id, { month: e.target.value })} autoComplete="off">
                      <option value="">Month…</option>
                      {MONTH_NAMES.map((m, k) => <option key={m} value={String(k + 1)}>{m}</option>)}
                    </select>
                  </div>
                  <div>
                    <label htmlFor={`${uid}-y${i}`}>Birth year</label>
                    <select id={`${uid}-y${i}`} name={`importYear${i}`} className="prev-select" value={en.year} onChange={(e) => set(c.id, { year: e.target.value })} autoComplete="off">
                      <option value="">Year…</option>
                      {years.map((y) => <option key={y} value={y}>{yearLabel(y)}</option>)}
                    </select>
                  </div>
                </div>
              </fieldset>
            )
          })}
          {err && <p className="prev-ch-err" role="alert">{err}</p>}
          <div className="prev-ch-actions">
            <button type="submit" className="btnT" disabled={busy}>{busy ? 'Adding…' : 'Add to account'}</button>
            <button type="button" className="prev-ch-ghost" onClick={onSnooze} disabled={busy}>Not now</button>
            {deleteBtn}
          </div>
          {deleteBlock}
        </form>
      )}
    </div>
  )
}
