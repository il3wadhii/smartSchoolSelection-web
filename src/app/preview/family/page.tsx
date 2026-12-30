'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { Lock, Pencil, Plus, RotateCw, Scale, Trash2 } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { schoolsAPI } from '@/lib/api'
import { useI18n } from '@/i18n/I18nProvider'
import SchoolThumb from '../components/SchoolThumb'
import { ChildPayload, ChildSaved, ImportItem, ServerChild } from '@/lib/childrenApi'
import { Child, SchoolCostInfo, familyTotals, feeKey, num } from '../lib/cost'
import { clearDeviceChildren, fetchCostInfo, importSnoozed, loadChildren, onChildrenChange, removeDeviceChildren, snoozeImport } from '../lib/family'
import { gradeOf, isOverride, nameOf, toCostChild, useChildren } from '../lib/children'
import { readParam, writeParam } from '../lib/urlState'
import { FeeSwitch } from '../components/CostCalculator'
import ChildForm from '../components/ChildForm'
import ImportDeviceChildren from '../components/ImportDeviceChildren'
import '../children.css'

// My family: each child (saved on the parent's account) with a grade and a
// school, costed with tuition + the school's extra charges, and the family's
// yearly total. The form lives at /preview/family?child=new|<id>.
// The yearly total is shown only when every child is costed; a fee a school has
// not published is never guessed and never counted as zero.

// Fixed colours, not theme tokens: in the night look --ink is the light text colour, and the initial is white.
const AV = ['#F4961E', '#1F8A78', '#5B4FA8', '#B4581A', '#2E6F95']
type Opt = { schoolID: number; schoolName: string; schoolImgURL?: string }
type Note = { kind: 'ok' | 'err'; text: string } | null
type TFn = ReturnType<typeof useI18n>['t']

const tally = (v: unknown): number => (Array.isArray(v) ? v.length : Number(v) || 0)

function savedNote(d: ChildSaved, t: TFn): string {
  const raw: unknown = d.alertsDeactivated
  const cnt = Array.isArray(raw) ? raw.length : typeof raw === 'number' ? raw : raw ? 1 : 0
  const changed = !!(d.gradeChanged && d.child)
  const grade = d.gradeChanged && d.child ? (gradeOf(d.child) ?? t('family.gradeNotSet')) : ''
  if (cnt > 0) return t(changed ? 'family.savedGradeAlerts' : 'family.savedAlerts', { count: cnt, grade })
  return changed ? t('family.savedGrade', { grade }) : t('family.saved')
}

export default function FamilyPage() {
  const { t, n: fmt, lang } = useI18n()
  const { isAuthenticated, isLoading } = useAuth()
  const kids = useChildren(isAuthenticated)
  const [editing, setEditing] = useState<string | null>(null) // 'new' | childID
  const [infos, setInfos] = useState<Record<number, SchoolCostInfo>>({})
  const [failed, setFailed] = useState<Record<number, boolean>>({}) // schools whose fee lookup finished without fees
  const [schools, setSchools] = useState<Opt[]>([])
  const [confirmRm, setConfirmRm] = useState<number | null>(null)
  const [note, setNote] = useState<Note>(null)
  const [device, setDevice] = useState<Child[]>([])
  const [snoozed, setSnoozed] = useState(true)
  const [retrying, setRetrying] = useState(false)
  const keepRef = useRef<HTMLButtonElement>(null)

  // ?child=new|<id> opens the form; written back with replaceState (no nickname or birth month ever)
  useEffect(() => {
    const p = readParam('child')
    if (p === 'new' || (p && /^\d+$/.test(p))) setEditing(p)
  }, [])
  const go = (v: string | null) => { setEditing(v); writeParam('child', v); if (typeof window !== 'undefined') window.scrollTo?.(0, 0) }

  // old device-only list, offered for import after sign-in
  useEffect(() => {
    if (!isAuthenticated) { setDevice([]); return }
    setDevice(loadChildren()); setSnoozed(importSnoozed())
    return onChildrenChange(() => setDevice(loadChildren()))
  }, [isAuthenticated])

  // the school list follows the page language (names and images only are used here)
  useEffect(() => {
    let alive = true
    schoolsAPI.list(1, 200, lang).then((res) => {
      if (alive && res.success && res.data) {
        const list: Opt[] = (res.data.schools || []).map((s: any) => ({ schoolID: s.schoolID, schoolName: s.schoolName, schoolImgURL: s.schoolImgURL }))
        setSchools(list.sort((a, b) => a.schoolName.localeCompare(b.schoolName)))
      }
    }).catch(() => {})
    return () => { alive = false }
  }, [lang])

  const editChild: ServerChild | null = editing && editing !== 'new' ? kids.children.find((c) => String(c.childID) === editing) || null : null
  // an id that is not in the list (deleted, or not ours) falls back to the list;
  // not while the list itself failed to load, or a deep link would be lost
  useEffect(() => {
    if (kids.loaded && !kids.error && editing && editing !== 'new' && !editChild) { setEditing(null); writeParam('child', null) }
  }, [kids.loaded, kids.error, editing, editChild])

  const costKids = useMemo(
    () => kids.children.map((c) => toCostChild(c, kids.children, schools.find((s) => s.schoolID === c.targetSchoolID)?.schoolName)).filter((c): c is Child => c !== null),
    [kids.children, schools],
  )
  const noGrade = kids.children.length - costKids.length

  // cost info for every school a child is at; a finished lookup with no fees is remembered in `failed`
  useEffect(() => {
    if (!isAuthenticated) return
    const ids = [...new Set(costKids.map((c) => c.schoolID).filter((x): x is number => x != null))].filter((id) => !infos[id] && !failed[id])
    if (!ids.length) return
    let alive = true
    Promise.all(ids.map((id) => fetchCostInfo(id, lang))).then((list) => {
      if (!alive) return
      const add: Record<number, SchoolCostInfo> = {}
      const bad: Record<number, boolean> = {}
      ids.forEach((id, i) => {
        const info = list[i]
        if (info) add[info.schoolID] = info
        else bad[id] = true
      })
      if (Object.keys(add).length) setInfos((p) => ({ ...p, ...add }))
      if (Object.keys(bad).length) setFailed((p) => ({ ...p, ...bad }))
    })
    return () => { alive = false }
  }, [costKids, infos, failed, isAuthenticated])

  const retryFees = (schoolID: number) => setFailed((p) => { const m = { ...p }; delete m[schoolID]; return m })

  const totals = useMemo(() => familyTotals(costKids, infos), [costKids, infos])
  const rowById = useMemo(() => Object.fromEntries(totals.rows.map((r) => [r.child.id, r])), [totals])
  // children whose school is chosen but whose fee lookup has not finished yet
  const pending = totals.rows.filter((r) => !r.cost && !r.info && r.child.schoolID != null && !failed[r.child.schoolID]).length
  const unpublished = totals.noFees - pending
  const complete = totals.complete && noGrade === 0

  // focus the safe choice when the remove confirmation opens
  useEffect(() => { if (confirmRm != null) keepRef.current?.focus() }, [confirmRm])

  // r.message in the three handlers below comes from the children API layer: left as received
  const patch = async (c: ServerChild, p: ChildPayload) => {
    const r = await kids.update(c.childID, p)
    if (!r.ok) setNote({ kind: 'err', text: r.message })
  }

  const onSave = async (payload: ChildPayload): Promise<string | null> => {
    if (editing === 'new') {
      const r = await kids.create(payload)
      if (!r.ok) return r.message
      setNote({ kind: 'ok', text: t('family.childAdded') })
    } else if (editChild) {
      const r = await kids.update(editChild.childID, payload)
      if (!r.ok) return r.message
      setNote({ kind: 'ok', text: savedNote(r.data, t) })
    }
    go(null)
    return null
  }

  const doRemove = async (c: ServerChild) => {
    const r = await kids.remove(c.childID)
    setConfirmRm(null)
    setNote(r.ok ? { kind: 'ok', text: t('family.removed') } : { kind: 'err', text: r.message })
  }

  const keepChild = (c: ServerChild) => {
    setConfirmRm(null)
    setTimeout(() => document.getElementById(`rm-${c.childID}`)?.focus(), 0)
  }

  const doImport = async (items: ImportItem[]): Promise<{ ok: boolean; message: string }> => {
    const r = await kids.importDevice(items)
    if (!r.ok) return { ok: false, message: r.message }
    const d = r.data
    const rejList = Array.isArray(d.rejected) ? d.rejected : d.rejected == null ? [] : null // null = a bare count: positions unknown
    const rej = tally(d.rejected)
    const done = tally(d.imported) + tally(d.skipped) // now on the account (skipped = already there)
    const rejIdx = new Set<number>((rejList || []).map((x: any) => Number(x?.index)).filter((i) => Number.isInteger(i)))
    // forget from the device only the children the API confirmed, and only if its counts add up
    const consistent = rejList !== null && done === items.length - rejIdx.size
    if (consistent) removeDeviceChildren(items.filter((_, i) => !rejIdx.has(i)).map((it) => it.clientKey))
    const left = loadChildren()
    setDevice(left)
    if (left.length === 0 && rej === 0) {
      setNote({ kind: 'ok', text: t('family.addedToAccount') })
    } else {
      const stay = Math.max(left.length, rej)
      const key = done > 0
        ? (rej > 0 ? 'family.importLeftDoneRej' : 'family.importLeftDone')
        : (rej > 0 ? 'family.importLeftRej' : 'family.importLeft')
      const text = t(key, { count: stay, done: fmt(done), rej: fmt(rej) })
      setNote({ kind: rej > 0 ? 'err' : 'ok', text })
    }
    return { ok: true, message: '' }
  }

  const tryAgain = async () => { setRetrying(true); await kids.reload(); setRetrying(false) }

  if (isLoading || (isAuthenticated && !kids.loaded)) return <div className="prev-c"><div className="prev-spinner" /></div>

  const header = (
    <div className="prev-fam-head">
      <div>
        <h1 className="prev-h2">{t('family.title')}</h1>
        <p>{t('family.intro')}</p>
      </div>
    </div>
  )

  if (!isAuthenticated) {
    return (
      <section className="prev-section" style={{ paddingTop: 26 }}>
        <div className="prev-c prev-fam">
          {header}
          <div className="prev-note">
            <span className="prev-note-ic"><Lock size={18} /></span>
            <div className="prev-note-txt">
              <b>{t('family.signInTitle')}</b>
              <p>{t('family.signInText')}</p>
            </div>
            <Link href="/preview/login?next=/preview/family" className="btnT">{t('family.signIn')}</Link>
          </div>
        </div>
      </section>
    )
  }

  const down = !!kids.error // the children list could not be loaded: do not offer to add or import
  const atMax = kids.children.length >= kids.maxChildren
  const showForm = !down && (editing === 'new' || !!editChild)

  return (
    <section className="prev-section" style={{ paddingTop: 26 }}>
      <div className="prev-c prev-fam prev-ch">
        {header}

        {note && <p className={note.kind === 'ok' ? 'prev-ch-ok' : 'prev-ch-err'} role={note.kind === 'ok' ? 'status' : 'alert'}>{note.text}</p>}

        {down && (
          <div className="prev-card prev-ch-down">
            <p className="prev-ch-err" role="alert">{kids.error}</p>
            <div><button type="button" className="btnO" onClick={tryAgain} disabled={retrying}><RotateCw size={18} aria-hidden="true" /> {retrying ? t('family.tryingAgain') : t('family.tryAgain')}</button></div>
          </div>
        )}

        {showForm ? (
          <ChildForm key={editing} child={editChild} academicYear={kids.academicYear} gradeRuleConfirmed={kids.gradeRuleConfirmed}
            onSave={onSave} onCancel={() => go(null)} />
        ) : (
          <>
            {!down && device.length > 0 && !snoozed && (
              <ImportDeviceChildren device={device} room={kids.maxChildren - kids.children.length} max={kids.maxChildren}
                onImport={doImport} onSnooze={() => { snoozeImport(); setSnoozed(true) }}
                onDelete={() => { clearDeviceChildren(); setDevice([]); setNote({ kind: 'ok', text: t('family.deletedDevice') }) }} />
            )}

            {!down && kids.children.length === 0 && (
              <div className="prev-card prev-ch-empty">
                <p>{t('family.empty')}</p>
                <button type="button" className="btnO" onClick={() => go('new')}><Plus size={18} /> {t('family.addChild')}</button>
              </div>
            )}

            {kids.children.map((c, i) => {
              const r = rowById[String(c.childID)]
              const name = nameOf(c, kids.children)
              const g = gradeOf(c)
              const sid = c.targetSchoolID
              const lookupFailed = sid != null && !!failed[sid] && !r?.cost && !r?.notPublished
              const opt = r?.info ? r.info.extraFees.filter((x) => x.mode === 'optional') : []
              const on = (c.extras?.on || {}) as Record<string, boolean>
              return (
                <div key={c.childID} className="prev-card prev-kid prev-ch-card">
                  <div className="prev-kid-top">
                    <span className="prev-kid-av" style={{ background: AV[i % AV.length] }} aria-hidden="true">{name.charAt(0).toUpperCase()}</span>
                    <div className="prev-kid-id">
                      <b style={{ fontFamily: 'var(--font-poppins)', fontSize: 17, color: 'var(--ink)' }}>{name}</b>
                      <div className="prev-ch-line">
                        {g
                          ? <span className="prev-ch-grade">{g} · {kids.academicYear}</span>
                          : <span className="prev-ch-grade none">{t('family.noGrade')}</span>}
                        {g && isOverride(c) && <span className="prev-ch-own">{t('family.yourChoice')}</span>}
                        {g && !isOverride(c) && !kids.gradeRuleConfirmed && <span className="prev-est">{t('family.estimate')}</span>}
                      </div>
                      <div className="prev-kid-schoolrow">
                      {(() => { const sc = schools.find((s) => s.schoolID === c.targetSchoolID); return sc ? <SchoolThumb src={sc.schoolImgURL} name={sc.schoolName} size={40} /> : null })()}
                      <select className="prev-select prev-kid-school" value={c.targetSchoolID ?? ''} aria-label={t('family.schoolFor', { name })} name={`school-${c.childID}`} autoComplete="off"
                        onChange={(e) => patch(c, { targetSchoolID: e.target.value ? Number(e.target.value) : null, extras: { ...(c.extras || {}), on: {} } })}>
                        <option value="">{t('family.chooseSchool')}</option>
                        {c.targetSchoolID != null && !schools.some((s) => s.schoolID === c.targetSchoolID) && <option value={c.targetSchoolID}>{rowById[String(c.childID)]?.info?.schoolName || t('family.chosenSchool')}</option>}
                        {schools.map((s) => <option key={s.schoolID} value={s.schoolID}>{s.schoolName}</option>)}
                      </select>
                      </div>
                    </div>
                    <div className="prev-kid-cost" aria-live="polite">
                      {r?.cost
                        ? <><b>{num(r.cost.perYear)}</b><small>{t('family.costPerYear', { currency: t('common.kwd') })}</small></>
                        : sid != null && g
                          ? r?.notPublished
                            ? <small>{t('family.notPublishedFor', { grade: g })}</small>
                            : lookupFailed
                              ? <small>{t('family.feesUnavailable')}</small>
                              : <small>{t('family.loading')}</small>
                          : null}
                    </div>
                    <div className="prev-ch-acts">
                      <button type="button" className="prev-ch-act" aria-label={t('family.editAria', { name })} onClick={() => go(String(c.childID))}><Pencil size={16} aria-hidden="true" /> {t('family.edit')}</button>
                      <button type="button" id={`rm-${c.childID}`} className="prev-ch-act rm" aria-label={t('family.removeAria', { name })} onClick={() => setConfirmRm(c.childID)}><Trash2 size={16} aria-hidden="true" /> {t('family.remove')}</button>
                    </div>
                  </div>

                  {confirmRm === c.childID && (
                    <div className="prev-kid-confirm" role="alert">
                      {t('family.removeConfirm', { name })}{' '}
                      <Link href="/preview/saved" style={{ color: 'var(--teald)', fontWeight: 700, textDecoration: 'underline' }}>{t('family.seeAlerts')}</Link>
                      <button type="button" className="yes" onClick={() => doRemove(c)}>{t('family.remove')}</button>
                      <button type="button" className="no" ref={keepRef} onClick={() => keepChild(c)}>{t('family.keep')}</button>
                    </div>
                  )}

                  {!g && <p className="prev-kid-note">{t('family.needGradeNote')} <Link href={`/preview/family?child=${c.childID}`} style={{ color: 'var(--teald)', fontWeight: 700 }}>{t('family.editName', { name })}</Link></p>}
                  {r?.notPublished && <p className="prev-kid-note">{t('family.notPublishedNote', { school: r.info?.schoolName ?? '', grade: g ?? '', name })}</p>}
                  {lookupFailed && sid != null && (
                    <p className="prev-kid-note">
                      {t('family.feesFailedNote', { name })}{' '}
                      <button type="button" className="prev-ch-act retry" aria-label={t('family.tryAgainAria', { name })} onClick={() => retryFees(sid)}><RotateCw size={16} aria-hidden="true" /> {t('family.tryAgain')}</button>
                    </p>
                  )}

                  {opt.map((x) => {
                    const k = feeKey(x); const active = !!on[k]
                    return (
                      <div key={k} className={`prev-kid-opt${active ? '' : ' off'}`}>
                        <span className="l"><FeeSwitch checked={active} label={t('family.extraFor', { label: x.label, name })} onChange={(v) => patch(c, { extras: { ...(c.extras || {}), on: { ...on, [k]: v } } })} />{x.label}</span>
                        <span className="v">{num(x.amount)}</span>
                      </div>
                    )
                  })}
                  {r?.cost && r.isSibling && r.cost.discount > 0 && (
                    <div className="prev-kid-sib"><span>{t('family.siblingDiscount', { pct: r.info?.siblingDiscountPct ?? '' })}</span><span>−{num(r.cost.discount)}</span></div>
                  )}
                  {r?.cost && !r.cost.hasExtras && <p className="prev-kid-note">{t('family.tuitionOnly')}</p>}
                </div>
              )
            })}

            {!down && kids.children.length > 0 && (
              <div style={{ margin: '4px 0 16px' }}>
                {atMax
                  ? <p className="prev-ch-hint">{t('family.maxChildren', { count: fmt(kids.maxChildren) })}</p>
                  : <button type="button" className="btnO" onClick={() => go('new')}><Plus size={18} /> {t('family.addChild')}</button>}
                <p className="prev-ch-consent">{t('family.consent')}</p>
              </div>
            )}

            {kids.children.length > 0 && (
              <div className="prev-fam-total">
                <div className="k">{t('family.totalLabel')}</div>
                <div className="row">
                  <div>
                    {complete && totals.oneTime > 0 && <div className="sub">{t('family.firstYear', { amount: num(totals.firstYear), currency: t('common.kwd') })}</div>}
                    {totals.noSchool > 0 && <div className="sub warn">{t('family.noSchool', { count: totals.noSchool })}</div>}
                    {unpublished > 0 && <div className="sub warn">{t('family.unpublished', { count: unpublished })}</div>}
                    {pending > 0 && <div className="sub">{t('family.loadingFees')}</div>}
                    {noGrade > 0 && <div className="sub warn">{t('family.noGradeCount', { count: noGrade })}</div>}
                    {!complete && <div className="sub">{t('family.totalPending')}</div>}
                  </div>
                  <div className="n" aria-live="polite">{complete ? <>{num(totals.perYear)}<i>{' '}{t('common.kwd')}</i></> : '—'}</div>
                </div>
                {complete && (
                  <div className="tags">
                    <span>{t('family.perMonth', { amount: num(totals.perMonth), currency: t('common.kwd') })}</span>
                    <span>{t('family.tuitionExtras', { tuition: num(totals.tuition - totals.discount), extras: num(totals.extras) })}</span>
                    {totals.discount > 0 && <span>{t('family.siblingsSave', { amount: num(totals.discount) })}</span>}
                  </div>
                )}
                <Link href="/preview/family/compare" className="btnT go"><Scale size={16} /> {t('family.compareCta')}</Link>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  )
}
