'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { readFilters, writeFilters } from './lib/urlState'
import Link from 'next/link'
import { schoolsAPI, getImageUrl } from '@/lib/api'
import { School } from '@/types'
import { matchesGradeFilter, GradeFilterKey, GRADE_CHIPS } from '@/lib/stages'
import { useI18n } from '@/i18n/I18nProvider'
import Marked from '@/i18n/Marked'
import { markedWords } from '@/lib/i18n'
import PartnerMarquee from './components/PartnerMarquee'
import PrevSchoolCard from './components/PrevSchoolCard'
import OrbitStage from './components/OrbitStage'
import { Map as MapIcon, ArrowRight, Search, Check } from 'lucide-react'

export default function PreviewHome() {
  const { t, n, lang } = useI18n()
  const [schools, setSchools] = useState<School[]>([])
  const [totals, setTotals] = useState<{ schools: number; reviews: number } | null>(null)
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setFailed(false)
    try {
      const [list, filters] = await Promise.all([schoolsAPI.list(1, 200, lang), schoolsAPI.filters(lang)])
      if (list.success && list.data) setSchools(list.data.schools || [])
      else setFailed(true)
      if (filters.success && filters.data?.totals) setTotals(filters.data.totals)
    } catch {
      setFailed(true)
    } finally {
      setLoading(false)
    }
  }, [lang])

  useEffect(() => {
    load()
  }, [load])

  const [search, setSearch] = useState('')
  const [grade, setGrade] = useState<GradeFilterKey | null>(null)
  const [seatsOnly, setSeatsOnly] = useState(false)
  const [urlReady, setUrlReady] = useState(false)

  // Filters live in the URL (?q=&grade=&seats=1) so a filtered view can be shared or reloaded.
  useEffect(() => {
    const f = readFilters()
    if (f.q) setSearch(f.q)
    if (f.grade) setGrade(f.grade)
    if (f.seats) setSeatsOnly(true)
    setUrlReady(true)
  }, [])
  useEffect(() => {
    if (urlReady) writeFilters({ q: search, grade, seats: seatsOnly })
  }, [urlReady, search, grade, seatsOnly])

  // Resets the three filters; the effect above then removes them from the URL.
  const clearFilters = () => {
    setSearch('')
    setGrade(null)
    setSeatsOnly(false)
  }

  const filtered = useMemo(
    () =>
      [...schools]
        .filter((s) => {
          // matching uses the English stored value (…En keys exist only in Arabic responses)
          if (grade && !matchesGradeFilter(s.educationalStageEn ?? s['Educational Stage'], grade)) return false
          if (seatsOnly && !s.seatsPublished) return false
          if (search) {
            const q = search.toLowerCase()
            // the area is searchable by what is shown (Arabic) and by its English original
            if (
              !s.schoolName.toLowerCase().includes(q) &&
              !s.Area?.toLowerCase().includes(q) &&
              !s.areaEn?.toLowerCase().includes(q) &&
              !s.address?.toLowerCase().includes(q)
            )
              return false
          }
          return true
        })
        .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0)),
    [schools, search, grade, seatsOnly]
  )

  // the title is one sentence ('Find and *compare* schools in Kuwait'); each word fades in on its own
  const h1 = markedWords(t('home.h1'))

  return (
    <>
      {/* ── Hero ─────────────────────────────────────────── */}
      <section className="prev-hero">
        <div className="prev-c">
          <div className="prev-show home">
            <OrbitStage schools={schools} />

            <h1 className="prev-show-h1">
              {h1.map((w, i) => (
                <span key={i} className={w.on ? 'w hl' : 'w'} style={{ ['--i' as never]: i }}>{w.text}{i < h1.length - 1 ? ' ' : ''}</span>
              ))}
            </h1>
            <p className="prev-show-sub">
              {t('home.sub')}
            </p>

            <div className="prev-hero-search">
              <label className="prev-search" htmlFor="school-search">
                <Search size={18} aria-hidden="true" />
                <input id="school-search" name="q" type="search" className="prev-input" placeholder={t('home.searchPlaceholder')} value={search} onChange={(e) => setSearch(e.target.value)} autoComplete="off" spellCheck={false} enterKeyHint="search" />
              </label>
              <div className="prev-chips">
                {GRADE_CHIPS.map((c) => (
                  <button key={c.key} type="button" className={`prev-chip ${grade === c.key ? 'on' : ''}`} aria-pressed={grade === c.key} onClick={() => setGrade(grade === c.key ? null : c.key)}>
                    {t(`home.chip.${c.key}`)}
                  </button>
                ))}
                <button type="button" className={`prev-chip ${seatsOnly ? 'on' : ''}`} aria-pressed={seatsOnly} onClick={() => setSeatsOnly((v) => !v)}>
                  <Check size={13} style={{ verticalAlign: '-2px' }} /> {t('home.seatsAvailable')}
                </button>
              </div>
              <div className="prev-hero-actions">
                <a href="#schools" className="btnO">{loading || failed ? t('home.showAll') : t('home.show', { count: filtered.length })} <ArrowRight size={18} /></a>
                <Link href="/preview/map" className="btnGhost"><MapIcon size={17} /> {t('home.explore')}</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Tools ────────────────────────────────────────── */}
      <section className="prev-section">
        <div className="prev-c">
          <h2 className="prev-h2"><Marked text={t('home.tools.title')} className="u" /></h2>
          <div className="prev-tools">
            <Link href="/preview/map" className="prev-tool">
              <h3>{t('home.tools.map.title')}</h3>
              <p>{t('home.tools.map.text')}</p>
            </Link>
            <Link href="/preview/compare" className="prev-tool">
              <h3>{t('home.tools.compare.title')}</h3>
              <p>{t('home.tools.compare.text')}</p>
            </Link>
            <Link href="#schools" className="prev-tool">
              <h3>{t('home.tools.fees.title')}</h3>
              <p>{t('home.tools.fees.text')}</p>
            </Link>
          </div>
        </div>
      </section>

      {/* ── Featured schools (real data) ─────────────────── */}
      <section className="prev-section" id="schools">
        <div className="prev-c">
          <h2 className="prev-h2"><Marked text={t('home.find.title')} className="u" /></h2>
          <p className="prev-sub">{t('home.find.sub')}</p>
          {loading ? (
            <div className="prev-spinner" />
          ) : failed ? (
            <div role="alert" style={{ textAlign: 'center', padding: '32px 0', fontSize: 16, color: 'var(--ink)' }}>
              <p style={{ margin: '0 0 14px', fontSize: 16, color: 'var(--ink)' }}>{t('home.loadFailed')}</p>
              <button type="button" className="btnT" style={{ minHeight: 44 }} onClick={load}>{t('home.retry')}</button>
            </div>
          ) : filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '32px 0', fontSize: 16, color: 'var(--ink)' }}>
              <p style={{ margin: '0 0 14px', fontSize: 16, color: 'var(--ink)' }}>{t('home.noMatch')}</p>
              <button type="button" className="btnT" style={{ minHeight: 44 }} onClick={clearFilters}>{t('home.clear')}</button>
            </div>
          ) : (
            <>
              <p className="prev-count">
                {t('home.count', { count: filtered.length })}
              </p>
              <div className="prev-sgrid">
                {filtered.map((s) => <PrevSchoolCard key={s.schoolID} s={s} />)}
              </div>
            </>
          )}
        </div>
      </section>

      {/* "Why choose Smart School" and "What parents say" go here later: the owner will fill them. */}

      {/* ── Schools on the guide (logos) ─────────────────── */}
      <section className="prev-section">
        <div className="prev-c">
          <h2 className="prev-h2"><Marked text={t('home.guide.title')} className="u" /></h2>
          <p className="prev-sub">{t('home.guide.sub', { total: n(totals?.schools ?? 39) })}</p>
        </div>
        {!loading && !failed && <PartnerMarquee schools={schools} />}
      </section>

      {/* ── CTA ──────────────────────────────────────────── */}
      <section className="prev-section">
        <div className="prev-c">
          <div className="prev-cta">
            <div>
              <h2><Marked text={t('home.cta.title')} className="o" /></h2>
              <p>{t('home.cta.text')}</p>
            </div>
            <Link href="#schools" className="btnT">{t('home.cta.button')} <ArrowRight size={18} /></Link>
          </div>
        </div>
      </section>
    </>
  )
}
