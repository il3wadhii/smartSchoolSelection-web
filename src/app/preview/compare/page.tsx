'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useCompare } from '@/contexts/CompareContext'
import { schoolsAPI, getImageUrl } from '@/lib/api'
import { schoolStages, EXACT_GRADES, StageKey } from '@/lib/stages'
import { num } from '../lib/cost'
import { useI18n } from '@/i18n/I18nProvider'
import { X, Check, Scale } from 'lucide-react'

interface ComparisonSchool {
  schoolID: number
  schoolName: string
  area: string
  system: string
  classSize: number
  educationalStage: string
  schoolImgURL?: string
  rating: { average: number | string; totalReviews: number }
  gradeFees: Array<{ grade: string; fees: number }>
  seatsByGrade: Record<string, number>
}

const GRADE_KEY = 'compare_grade'
const STAGE_DOT: Record<StageKey, string> = { nur: '#F4961E', kg: '#5DCAA5', pri: '#1F8A78', int: '#3E7CB1', high: '#155E51' }

// A translated text may mark one part with *asterisks*: it is shown bold teal.
function marked(text: string): React.ReactNode[] {
  return text.split(/\*(.+?)\*/g).map((p, i) => (i % 2 ? <b key={i} style={{ color: 'var(--teal)' }}>{p}</b> : p))
}

function FamilyCostLink() {
  const { t } = useI18n()
  return (
    <div className="prev-card prev-fam-link">
      <div>
        <b>{t('compare.familyLink.title')}</b>
        <p>{t('compare.familyLink.text')}</p>
      </div>
      <Link href="/preview/family/compare" className="btnT">{t('compare.familyLink.cta')}</Link>
    </div>
  )
}

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase()
}

export default function PreviewCompare() {
  const { t, n, lang } = useI18n()
  const { compareIds, toggleCompare, removeCompare, clearCompare, maxReached } = useCompare()
  const [grade, setGrade] = useState('')
  const [allSchools, setAllSchools] = useState<Array<{ schoolID: number; schoolName: string; schoolImgURL?: string }>>([])
  const [schools, setSchools] = useState<ComparisonSchool[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    try { const s = localStorage.getItem(GRADE_KEY); if (s && EXACT_GRADES.includes(s)) setGrade(s) } catch {}
  }, [])
  const chooseGrade = (g: string) => { setGrade(g); try { localStorage.setItem(GRADE_KEY, g) } catch {} }

  useEffect(() => {
    let cancelled = false
    schoolsAPI.list(1, 200, lang).then((res) => {
      if (!cancelled && res.success && res.data) setAllSchools(res.data.schools || [])
    }).catch(() => {})
    return () => { cancelled = true }
  }, [lang])

  useEffect(() => {
    if (compareIds.length < 2) { setSchools([]); return }
    let cancelled = false
    ;(async () => {
      setLoading(true); setError('')
      try {
        const res = await schoolsAPI.compare(compareIds, lang)
        if (!cancelled) {
          if (res.success && res.data) setSchools(res.data.schools || [])
          else setError(res.message || 'failed')
        }
      } catch (err: any) {
        if (!cancelled) setError(err.response?.status === 401 ? 'login' : 'failed')
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => { cancelled = true }
  }, [compareIds, lang])

  const stageLabel: Record<StageKey, string> = {
    nur: t('compare.stage.nur'),
    kg: t('compare.stage.kg'),
    pri: t('compare.stage.pri'),
    int: t('compare.stage.int'),
    high: t('compare.stage.high'),
  }
  const money = (v: number) => `${num(v)} ${t('common.kwd')}`

  const picker = allSchools.filter((s) => !compareIds.includes(s.schoolID))
  const feeFor = (s: ComparisonSchool) => { const r = s.gradeFees?.find((f) => f.grade === grade); return r ? Number(r.fees) : null }
  const seatsFor = (s: ComparisonSchool) => { const v = s.seatsByGrade?.[grade]; return v === undefined ? null : Number(v) }
  const fees = schools.map(feeFor).filter((f): f is number => f !== null)
  const bestFee = fees.length > 1 ? Math.min(...fees) : null
  const seats = schools.map(seatsFor).filter((v): v is number => v !== null && v > 0)
  const bestSeats = seats.length > 1 ? Math.max(...seats) : null
  const ratings = schools.map((s) => Number(s.rating?.average) || 0)
  const bestRating = Math.max(...ratings, 0)
  const sizes = schools.map((s) => Number(s.classSize) || Infinity)
  const bestSize = Math.min(...sizes)

  const Good = ({ children }: { children: React.ReactNode }) => (
    <span className="good">{children}<Check size={13} /></span>
  )
  const GradePicker = () => (
    <select className="prev-select" value={grade} onChange={(e) => chooseGrade(e.target.value)} aria-label={t('compare.gradeLabel')}>
      <option value="">{t('compare.gradePlaceholder')}</option>
      {EXACT_GRADES.map((g) => <option key={g} value={g}>{g}</option>)}
    </select>
  )
  const SchoolPicker = ({ label }: { label: string }) => (
    <select className="prev-select" value="" onChange={(e) => { const id = parseInt(e.target.value); if (id) toggleCompare(id) }} aria-label={label}>
      <option value="">{label}</option>
      {picker.map((s) => <option key={s.schoolID} value={s.schoolID}>{s.schoolName}</option>)}
    </select>
  )

  // Step 1 — grade
  if (!grade) {
    return (
      <div className="prev-c prev-stub">
        <span className="ic"><Scale size={30} /></span>
        <h2 className="prev-h2">{t('compare.step1.title')}</h2>
        <p className="prev-sub">{t('compare.step1.text')}</p>
        <div className="prev-csel"><GradePicker /></div>
      </div>
    )
  }
  // Step 2 — schools
  if (compareIds.length < 2) {
    return (
      <div className="prev-c prev-stub">
        <span className="ic"><Scale size={30} /></span>
        <h2 className="prev-h2">{t('compare.step2.title')}</h2>
        <p className="prev-sub">{marked(t('compare.step2.text', { grade }))}</p>
        <div className="prev-csel">
          <GradePicker />
          <SchoolPicker label={compareIds.length === 0 ? t('compare.pickFirst') : t('compare.pickAnother')} />
          {compareIds.length === 1 && <p style={{ fontSize: 16, color: 'var(--muted)', fontWeight: 600 }}>{t('compare.oneSelected')}</p>}
        </div>
      </div>
    )
  }

  return (
    <section className="prev-section" style={{ paddingTop: 26 }}>
      <div className="prev-c">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
          <h2 className="prev-h2" style={{ textAlign: 'start', margin: 0 }}>{t('compare.title')}</h2>
          <button type="button" className="prev-clearall" onClick={() => { if (window.confirm(t('compare.clearConfirm'))) clearCompare() }}>{t('compare.clearAll')}</button>
        </div>
        <p className="prev-sub" style={{ textAlign: 'start', margin: '6px 0 16px' }}>
          {marked(t('compare.shownFor', { grade }))}
        </p>
        <div style={{ maxWidth: 220, marginBottom: 16 }}><GradePicker /></div>

        {loading ? (
          <div className="prev-spinner" />
        ) : error === 'login' ? (
          <div className="prev-stub" style={{ padding: '40px 0' }}>
            <h3 className="ff" style={{ fontSize: 18, fontWeight: 700 }}>{t('compare.login.title')}</h3>
            <p className="prev-sub">{t('compare.login.text')}</p>
            <Link href="/preview/login?next=/preview/compare" className="btnT">{t('compare.login.cta')}</Link>
          </div>
        ) : error ? (
          <div className="prev-stub" style={{ padding: '40px 0', color: 'var(--muted)', fontWeight: 600 }}>{error === 'failed' ? t('compare.failed') : error}</div>
        ) : (
          <>
            <div className="prev-ctable">
              <div className="prev-crow">
                <div className="prev-clabel">{t('compare.col.school')}</div>
                {schools.map((s) => {
                  // the compare answer carries no picture: take it from the school list
                  const logo = getImageUrl(s.schoolImgURL || allSchools.find((x) => x.schoolID === s.schoolID)?.schoolImgURL)
                  return (
                    <div key={s.schoolID} className="prev-chead">
                      <button type="button" className="rm" onClick={() => removeCompare(s.schoolID)} aria-label={t('compare.remove', { name: s.schoolName })}><X size={14} /></button>
                      {logo ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={logo} alt="" width={56} height={56} decoding="async" />
                      ) : (
                        <span className="mono">{initials(s.schoolName)}</span>
                      )}
                      <Link href={`/preview/schools/${s.schoolID}`} className="nm">{s.schoolName}</Link>
                    </div>
                  )
                })}
              </div>

              {[
                { k: t('compare.row.fees', { grade }), r: (s: ComparisonSchool) => { const f = feeFor(s); if (f === null) return '—'; const txt = money(f); return bestFee !== null && f === bestFee ? <Good>{txt}</Good> : txt } },
                { k: t('compare.row.seats', { grade }), r: (s: ComparisonSchool) => { const v = seatsFor(s); if (v === null) return '—'; if (v === 0) return <span style={{ color: 'var(--oranged)' }}>{t('compare.full')}</span>; return bestSeats !== null && v === bestSeats ? <Good>{n(v)}</Good> : n(v) } },
                { k: t('compare.row.rating'), r: (s: ComparisonSchool) => { const v = Number(s.rating?.average) || 0; if (!s.rating?.totalReviews) return '—'; const txt = `★ ${v}`; return v === bestRating && v > 0 ? <Good>{txt}</Good> : txt } },
                { k: t('compare.row.classSize'), r: (s: ComparisonSchool) => { const c = Number(s.classSize); if (!c) return '—'; return c === bestSize ? <Good>{n(c)}</Good> : n(c) } },
                { k: t('compare.row.curriculum'), r: (s: ComparisonSchool) => s.system || '—' },
                { k: t('compare.row.stages'), r: (s: ComparisonSchool) => (
                  <span style={{ display: 'inline-flex', gap: 5, justifyContent: 'center' }}>
                    {schoolStages(s.educationalStage).map((k) => <i key={k} className={`sd-${k}`} title={stageLabel[k]} style={{ width: 9, height: 9, borderRadius: '50%', background: STAGE_DOT[k], display: 'inline-block' }} />)}
                  </span>
                ) },
                { k: t('compare.row.reviews'), r: (s: ComparisonSchool) => n(s.rating?.totalReviews ?? 0) },
              ].map((row) => (
                <div key={row.k} className="prev-crow">
                  <div className="prev-clabel">{row.k}</div>
                  {schools.map((s) => <div key={s.schoolID} className="prev-ccell">{row.r(s)}</div>)}
                </div>
              ))}
            </div>
            <p style={{ fontSize: 16, color: 'var(--muted)', fontWeight: 600, marginTop: 10, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <Check size={16} style={{ color: 'var(--teald)' }} /> {t('compare.legend', { grade })}
            </p>
            {!maxReached && <div style={{ maxWidth: 360, marginTop: 14 }}><SchoolPicker label={t('compare.addAnother')} /></div>}
            <FamilyCostLink />
          </>
        )}
      </div>
    </section>
  )
}
