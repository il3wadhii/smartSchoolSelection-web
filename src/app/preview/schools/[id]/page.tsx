'use client'

import { ReactNode, useEffect, useMemo, useState } from 'react'
import { useParams } from 'next/navigation'
import { readParam, writeParam } from '../../lib/urlState'
import Link from 'next/link'
import { schoolsAPI, getImageUrl } from '@/lib/api'
import { SchoolDetails, Rating } from '@/types'
import { schoolStages, StageKey, stageGradeGroups, ALL_STAGES } from '@/lib/stages'
import { stripNameMarkers } from '@/lib/stripMarkers'
import SaveHeart from '../../components/SaveHeart'
import CostCalculator from '../../components/CostCalculator'
import NotifyMe from '../../components/NotifyMe'
import { toCostInfo } from '../../lib/family'
import { num } from '../../lib/cost'
import { useChildren } from '../../lib/children'
import { normGrade, useSeatAlerts } from '../../lib/seatAlerts'
import { useAuth } from '@/contexts/AuthContext'
import { useI18n } from '@/i18n/I18nProvider'
import { ArrowLeft, MapPin, Phone, Globe, Scale, Lock, ChevronDown, Star, Navigation, Bell } from 'lucide-react'

const STAGE_DOT: Record<StageKey, string> = {
  nur: '#F4961E', kg: '#5DCAA5', pri: '#1F8A78', int: '#3E7CB1', high: '#155E51',
}

type TabKey = 'info' | 'location' | 'fees' | 'reviews'
const TABS: { key: TabKey; labelKey: string }[] = [
  { key: 'info', labelKey: 'school.tab.info' },
  { key: 'location', labelKey: 'school.tab.location' },
  { key: 'fees', labelKey: 'school.tab.fees' },
  { key: 'reviews', labelKey: 'school.tab.reviews' },
]

// Stage names (Preschool, KG, ...) are fixed UI words, so they are translated by stage key.
const STAGE_KEY: Record<StageKey, string> = {
  nur: 'school.stage.nur', kg: 'school.stage.kg', pri: 'school.stage.pri', int: 'school.stage.int', high: 'school.stage.high',
}

const MARK = '\u0001'

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase()
}

function Stars({ value, empty = '#E3E1D6' }: { value: number; empty?: string }) {
  const v = Math.round(value)
  return (
    <span style={{ display: 'inline-flex', gap: 2 }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} size={15} className={i <= v ? undefined : 'st-empty'} fill={i <= v ? '#F4961E' : 'transparent'} color={i <= v ? '#F4961E' : empty} strokeWidth={2} />
      ))}
    </span>
  )
}

export default function PreviewSchoolDetail() {
  const { t, n, d, dir, lang } = useI18n()
  const params = useParams()
  const id = Number(params?.id)
  const { isAuthenticated } = useAuth()
  const [school, setSchool] = useState<SchoolDetails | null>(null)
  const [reviews, setReviews] = useState<Rating[]>([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<TabKey>('info')
  const [open, setOpen] = useState<Record<string, boolean>>({})
  const [picFailed, setPicFailed] = useState(false)
  // Google Maps loads only after the parent asks for it (Google may set cookies).
  const [showGmap, setShowGmap] = useState(false)
  const seatAlerts = useSeatAlerts(isAuthenticated)
  const kids = useChildren(isAuthenticated)

  // ?tab=fees deep-links a tab; the active tab is written back without navigation.
  useEffect(() => {
    const want = readParam('tab')
    if (TABS.some((x) => x.key === want)) setTab(want as TabKey)
  }, [])
  const pickTab = (k: TabKey) => { setTab(k); writeParam('tab', k === 'info' ? null : k) }
  const onTabKey = (e: React.KeyboardEvent<HTMLButtonElement>, i: number) => {
    const step = e.key === (dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight') ? 1 : e.key === (dir === 'rtl' ? 'ArrowRight' : 'ArrowLeft') ? -1 : e.key === 'Home' ? -i : e.key === 'End' ? TABS.length - 1 - i : 0
    if (!step) return
    e.preventDefault()
    const next = (i + step + TABS.length) % TABS.length
    pickTab(TABS[next].key)
    ;(e.currentTarget.parentElement?.children[next] as HTMLElement | undefined)?.focus()
  }

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const [detailRes, ratingsRes] = await Promise.all([
          schoolsAPI.detail(id, lang),
          schoolsAPI.ratings(id).catch(() => null),
        ])
        if (cancelled) return
        if (detailRes.success && detailRes.data) setSchool(detailRes.data)
        if (ratingsRes?.success && ratingsRes.data) setReviews(ratingsRes.data.reviews || [])
      } catch {
        /* prototype */
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => { cancelled = true }
  }, [id, lang])

  const stageGroups = useMemo(() => stageGradeGroups(school?.gradeFees, school?.availability), [school])
  const costInfo = useMemo(() => (school?.gradeFees?.length ? toCostInfo(school) : null), [school])

  // "1,200.000 KWD" with the currency word from the dictionary; '—' when there is no figure
  const money = (v: number | null | undefined) => (num(v) === '—' ? '—' : `${num(v)} ${t('common.kwd')}`)
  const oneDecimal = { minimumFractionDigits: 1, maximumFractionDigits: 1 }

  if (loading) {
    return <div className="prev-c" style={{ paddingTop: 30 }}><div className="prev-spinner" /></div>
  }
  if (!school) {
    return (
      <div className="prev-c prev-stub">
        <h2 className="prev-h2">{t('school.notFound.title')}</h2>
        <Link href="/preview#schools" className="btnT" style={{ marginTop: 16 }}>{t('school.notFound.back')}</Link>
      </div>
    )
  }

  const logo = getImageUrl(school.schoolImgURL)
  // the stage chips are worked out from the English stored value (educationalStageEn exists only in Arabic responses)
  const stages = schoolStages(school.educationalStageEn ?? school['Educational Stage'])
  const ratingNum = Number(school.rating?.average) || 0
  const reviewCount = school.rating?.totalReviews ?? reviews.length
  const url = school.URL
  const phone = school.phone
  const lat = (school as any).latitude ?? school.location?.latitude
  const lng = (school as any).longitude ?? school.location?.longitude
  const hasCoords = typeof lat === 'number' && typeof lng === 'number'
  const classSize = school['Number of Student in class']
  const noteParts = t('school.notify.note', { action: MARK }).split(MARK)
  const noteBefore = noteParts[0]
  const noteAfter = noteParts[1] ?? ''

  return (
    <section className="prev-section" style={{ paddingTop: 22 }}>
      <div className="prev-c">
        {/* Hero */}
        <div className="prev-dhero">
          {logo && !picFailed ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="bg" src={logo} alt="" width={1200} height={600} fetchPriority="high" onError={() => setPicFailed(true)} />
          ) : (
            /* no picture (or it failed to load): the school's initial */
            <span className="mono" aria-hidden="true">{(school.schoolName || 'S').trim()[0].toUpperCase()}</span>
          )}
          <span className="scrim" />
          <Link href="/preview#schools" className="prev-dback" aria-label={t('school.back.aria')}><ArrowLeft size={18} /></Link>
          <span className="prev-dsave"><SaveHeart id={school.schoolID} /></span>
          <div className="inner">
            <h1><bdi>{school.schoolName}</bdi></h1>
            <div className="area"><MapPin size={15} /> <bdi>{school.Area}</bdi>{school.system ? <> · <bdi>{school.system}</bdi></> : ''}</div>
            <div className="rate">
              <Stars value={ratingNum} empty="rgba(255,255,255,.5)" />
              <span>{reviewCount > 0 ? t('school.hero.rating', { rating: n(ratingNum, oneDecimal), count: reviewCount }) : t('school.hero.noReviews')}</span>
            </div>
          </div>
        </div>

        {/* Action buttons: teal / ink only. Orange is kept for the one main action (Add this child). */}
        <div className="prev-dactions">
          {phone && <a href={`tel:${phone}`} className="prev-dbtn t"><Phone size={17} /> {t('school.action.call')}</a>}
          {url && <a href={url} target="_blank" rel="noopener noreferrer" className="prev-dbtn n"><Globe size={17} /> {t('school.action.website')}</a>}
          <Link href="/preview/compare" className="prev-dbtn t"><Scale size={17} /> {t('school.action.compare')}</Link>
        </div>

        {/* Stage chips (brand signature) */}
        {stages.length > 0 && (
          <div className="prev-dstages">
            {/* every stage is listed so the stage line can be drawn; the ones this school doesn't teach are dimmed */}
            {ALL_STAGES.map((k) => {
              const has = stages.includes(k)
              return <span key={k} className={has ? undefined : 'off'} aria-hidden={has ? undefined : true}><i className={`sd-${k}`} style={{ background: STAGE_DOT[k] }} />{t(STAGE_KEY[k])}</span>
            })}
          </div>
        )}

        {/* Tabs */}
        <div className="prev-dtabs" role="tablist">
          {TABS.map((tb, i) => (
            <button key={tb.key} type="button" id={`tab-${tb.key}`} role="tab" aria-selected={tab === tb.key} aria-controls={`panel-${tb.key}`} tabIndex={tab === tb.key ? 0 : -1} className={`prev-dtab${tab === tb.key ? ' on' : ''}`} onClick={() => pickTab(tb.key)} onKeyDown={(e) => onTabKey(e, i)}>
              {t(tb.labelKey)}
            </button>
          ))}
        </div>

        <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
        {/* ── INFO ── */}
        {tab === 'info' && (
          <>
            <div className="prev-card prev-about">
              <h3>{t('school.info.about')}</h3>
              {/* dir="auto": an English About inside the Arabic page starts on its own side, so its full stop stays at the end */}
              {/* stripNameMarkers: the translators' {{name}} markers must never be shown */}
              <p dir="auto">{stripNameMarkers(school.about).trim() || t('school.info.noDescription')}</p>
            </div>
            <div className="prev-card">
              <h3>{t('school.info.key')}</h3>
              <div className="prev-kv"><span className="k">{t('school.info.stage')}</span><span className="v">{school['Educational Stage'] ? <bdi>{school['Educational Stage']}</bdi> : '—'}</span></div>
              <div className="prev-kv"><span className="k">{t('school.info.curriculum')}</span><span className="v">{school.system ? <bdi>{school.system}</bdi> : '—'}</span></div>
              <div className="prev-kv"><span className="k">{t('school.info.languages')}</span><span className="v">{school.languages ? <bdi>{school.languages}</bdi> : '—'}</span></div>
              <div className="prev-kv"><span className="k">{t('school.info.coed')}</span><span className="v">{school.coedStatus ? <bdi>{school.coedStatus}</bdi> : '—'}</span></div>
              <div className="prev-kv"><span className="k">{t('school.info.classSize')}</span><span className="v">{classSize ? t('school.info.students', { count: classSize }) : '—'}</span></div>
            </div>
            <div className="prev-card prev-contact">
              <h3>{t('school.contact.title')}</h3>
              <div className="row"><div className="lbl">{t('school.contact.address')}</div><div className="val">{school.address ? <bdi>{school.address}</bdi> : '—'}</div></div>
              <div className="row"><div className="lbl">{t('school.contact.phone')}</div>{phone ? <a className="val link" href={`tel:${phone}`}><bdi>{phone}</bdi></a> : <div className="val">—</div>}</div>
              <div className="row"><div className="lbl">{t('school.contact.website')}</div>{url ? <a className="val link" href={url} target="_blank" rel="noopener noreferrer"><bdi>{url}</bdi></a> : <div className="val">—</div>}</div>
            </div>
          </>
        )}

        {/* ── LOCATION ── */}
        {tab === 'location' && (
          hasCoords ? (
            <div className="prev-card" style={{ padding: 0, overflow: 'hidden' }}>
              <div className="prev-mapwrap" style={{ height: 380 }}>
                {showGmap ? (
                  <iframe
                    title={t('school.map.title', { name: school.schoolName })}
                    src={`https://www.google.com/maps?q=${lat},${lng}&z=15&hl=en&output=embed`}
                    style={{ border: 0, width: '100%', height: '100%', display: 'block' }}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    allowFullScreen
                  />
                ) : (
                  <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, padding: 20, textAlign: 'center' }}>
                    <button type="button" className="btnT" style={{ minHeight: 44 }} onClick={() => setShowGmap(true)}>
                      <MapPin size={16} aria-hidden="true" /> {t('school.map.show')}
                    </button>
                    <p style={{ margin: 0, fontSize: 16, color: 'var(--muted)' }}>{t('school.map.cookies')}</p>
                  </div>
                )}
              </div>
              <div className="prev-locfoot">
                <div className="addr"><span className="k">{t('school.contact.address')}</span><span className="v">{school.address ? <bdi>{school.address}</bdi> : '—'}</span></div>
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="prev-dirbtn"
                >
                  <Navigation size={16} /> {t('school.map.direction')}
                </a>
              </div>
            </div>
          ) : (
            <div className="prev-card" style={{ textAlign: 'center', color: 'var(--muted)', fontWeight: 600 }}>{t('school.map.unavailable')}</div>
          )
        )}

        {/* ── FEES ── */}
        {tab === 'fees' && (
          <>
            {!isAuthenticated && (
              <div className="prev-note">
                <span className="prev-note-ic"><Lock size={18} /></span>
                <div className="prev-note-txt">
                  <b>{t('school.fees.signInTitle')}</b>
                  <p>{t('school.fees.signInText')}</p>
                </div>
                <Link href={`/preview/login?next=/preview/schools/${school.schoolID}`} className="btnT">{t('school.fees.signIn')}</Link>
              </div>
            )}

            {stageGroups.length > 0 ? (
              <div className="prev-acc">
                {stageGroups.map((g) => {
                  const isOpen = !!open[g.key]
                  return (
                    <div key={g.key} className="prev-accitem">
                      <button type="button" className="prev-acchead" aria-expanded={isOpen} aria-controls={`acc-${g.key}`} onClick={() => setOpen((o) => ({ ...o, [g.key]: !o[g.key] }))}>
                        <span className="prev-acctitle">{t(STAGE_KEY[g.key as StageKey])}<span className="prev-accsub">{t('school.fees.gradeCount', { count: g.rows.length })}</span></span>
                        <span className="prev-accright">
                          {g.feeFrom !== null && <span>{t('school.fees.from', { amount: num(g.feeFrom), currency: t('common.kwd') })}</span>}
                          {g.seatsTotal !== null && <span className="seats">{t('school.fees.seatsTotal', { count: g.seatsTotal })}</span>}
                          <ChevronDown size={18} className={isOpen ? 'rot' : ''} />
                        </span>
                      </button>
                      {isOpen && (
                        <div className="prev-accbody" id={`acc-${g.key}`}>
                          <div className="prev-gradehead"><span>{t('school.fees.colGrade')}</span><span>{t('school.fees.colFees')}</span><span>{t('school.fees.colSeats')}</span></div>
                          {g.rows.map((r) => (
                            <div key={r.grade} className="prev-graderow">
                              <span className="g">{r.grade}</span>
                              <span className="f">{r.fees !== null ? money(r.fees) : '—'}</span>
                              <div className="s">
                                {r.seats === null ? '—' : r.seats > 0 ? <span className="ok">{t('school.fees.open', { count: r.seats })}</span> : <span className="full">{t('school.fees.full')}</span>}
                                {isAuthenticated && (r.seats === null || r.seats === 0) && normGrade(r.grade) && (
                                  <NotifyMe schoolID={school.schoolID} grade={r.grade} seatAlerts={seatAlerts} kids={kids} />
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            ) : isAuthenticated ? (
              <div className="prev-card" style={{ textAlign: 'center', color: 'var(--muted)', fontWeight: 600 }}>{t('school.fees.none')}</div>
            ) : null}

            {isAuthenticated && stageGroups.some((g) => g.rows.some((r) => r.seats === null || r.seats === 0)) && (
              <p className="prev-notify-note" role="status">
                <Bell size={14} aria-hidden="true" />
                <span>{noteBefore}<b>{t('school.notify.action')}</b>{noteAfter}{seatAlerts.error && <span className="err"> {seatAlerts.error}</span>}</span>
              </p>
            )}

            {isAuthenticated && costInfo && <CostCalculator info={costInfo} kids={kids} />}
          </>
        )}

        {/* ── REVIEWS ── */}
        {tab === 'reviews' && (
          <>
            <div className="prev-card prev-revsum">
              <div className="big">{reviewCount > 0 ? n(ratingNum, oneDecimal) : '—'}</div>
              <div>
                <Stars value={ratingNum} />
                <div className="cnt">{t('school.reviews.count', { count: reviewCount })}</div>
              </div>
            </div>
            {reviews.length > 0 ? (
              reviews.map((r, i) => (
                <div key={r.ratingID ?? i} className="prev-card prev-revitem">
                  <div className="top">
                    <span className="who">{r.userName ? <bdi>{r.userName}</bdi> : t('school.reviews.parent')}</span>
                    <Stars value={Number(r.rating) || 0} />
                  </div>
                  {r.comment && <p dir="auto">{r.comment}</p>}
                  {r.createdOn && <span className="date">{d(new Date(r.createdOn), { day: 'numeric', month: 'short', year: 'numeric' })}</span>}
                </div>
              ))
            ) : (
              <div className="prev-card" style={{ textAlign: 'center', color: 'var(--muted)', fontWeight: 600 }}>{t('school.reviews.none')}</div>
            )}
          </>
        )}
        </div>
      </div>
    </section>
  )
}
