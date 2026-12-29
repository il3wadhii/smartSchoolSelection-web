'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { readFilters, writeFilters } from './lib/urlState'
import Link from 'next/link'
import { schoolsAPI, getImageUrl } from '@/lib/api'
import { School } from '@/types'
import { matchesGradeFilter, GradeFilterKey, GRADE_CHIPS } from '@/lib/stages'
import PartnerMarquee from './components/PartnerMarquee'
import PrevSchoolCard from './components/PrevSchoolCard'
import OrbitStage from './components/OrbitStage'
import PrevFooter from './components/PrevFooter'
import { Map as MapIcon, ArrowRight, Search, Check } from 'lucide-react'

const H1_WORDS = ['Find', 'the']

export default function PreviewHome() {
  const [schools, setSchools] = useState<School[]>([])
  const [totals, setTotals] = useState<{ schools: number; reviews: number } | null>(null)
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setFailed(false)
    try {
      const [list, filters] = await Promise.all([schoolsAPI.list(1, 200), schoolsAPI.filters()])
      if (list.success && list.data) setSchools(list.data.schools || [])
      else setFailed(true)
      if (filters.success && filters.data?.totals) setTotals(filters.data.totals)
    } catch {
      setFailed(true)
    } finally {
      setLoading(false)
    }
  }, [])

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
          if (grade && !matchesGradeFilter(s['Educational Stage'], grade)) return false
          if (seatsOnly && !s.seatsPublished) return false
          if (search) {
            const q = search.toLowerCase()
            if (
              !s.schoolName.toLowerCase().includes(q) &&
              !s.Area?.toLowerCase().includes(q) &&
              !s.address?.toLowerCase().includes(q)
            )
              return false
          }
          return true
        })
        .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0)),
    [schools, search, grade, seatsOnly]
  )


  return (
    <>
      {/* ── Hero ─────────────────────────────────────────── */}
      <section className="prev-hero">
        <div className="prev-c">
          <div className="prev-show home">
            <OrbitStage schools={schools} />

            <h1 className="prev-show-h1">
              {H1_WORDS.map((w, i) => (
                <span key={i} className="w" style={{ ['--i' as never]: i }}>{w}&nbsp;</span>
              ))}
              <span className="w hl" style={{ ['--i' as never]: H1_WORDS.length }}>best school</span>
              <span className="w" style={{ ['--i' as never]: H1_WORDS.length + 1 }}>&nbsp;in Kuwait</span>
            </h1>
            <p className="prev-show-sub">
              Every preschool, KG and school — fees, curricula, live seats and real parent reviews. In one place.
            </p>

            <div className="prev-hero-search">
              <label className="prev-search" htmlFor="school-search">
                <Search size={18} aria-hidden="true" />
                <input id="school-search" name="q" type="search" className="prev-input" placeholder="School name or area, e.g. Salwa…" value={search} onChange={(e) => setSearch(e.target.value)} autoComplete="off" spellCheck={false} enterKeyHint="search" />
              </label>
              <div className="prev-chips">
                {GRADE_CHIPS.map((c) => (
                  <button key={c.key} type="button" className={`prev-chip ${grade === c.key ? 'on' : ''}`} aria-pressed={grade === c.key} onClick={() => setGrade(grade === c.key ? null : c.key)}>
                    {c.label}
                  </button>
                ))}
                <button type="button" className={`prev-chip ${seatsOnly ? 'on' : ''}`} aria-pressed={seatsOnly} onClick={() => setSeatsOnly((v) => !v)}>
                  <Check size={13} style={{ verticalAlign: '-2px' }} /> Seats available
                </button>
              </div>
              <div className="prev-hero-actions">
                <a href="#schools" className="btnO">Show {loading || failed ? '' : `${filtered.length} `}schools <ArrowRight size={18} /></a>
                <Link href="/preview/map" className="btnGhost"><MapIcon size={17} /> Explore the map</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Tools ────────────────────────────────────────── */}
      <section className="prev-section">
        <div className="prev-c">
          <h2 className="prev-h2">An <span className="u">easier way</span> to choose a school</h2>
          <div className="prev-tools">
            <Link href="/preview/map" className="prev-tool">
              <h3>Map</h3>
              <p>Every school on one map, with what is near your home or your work.</p>
            </Link>
            <Link href="/preview/compare" className="prev-tool">
              <h3>Compare</h3>
              <p>Two to four schools side by side, fees and seats grade by grade.</p>
            </Link>
            <Link href="#schools" className="prev-tool">
              <h3>Fees and seats</h3>
              <p>Real annual fees for each grade and the places open right now, kept up to date by the schools.</p>
            </Link>
          </div>
        </div>
      </section>

      {/* ── Featured schools (real data) ─────────────────── */}
      <section className="prev-section" id="schools">
        <div className="prev-c">
          <h2 className="prev-h2">Find <span className="u">your school</span></h2>
          <p className="prev-sub">Every private school in Kuwait. Use the search above to narrow the list.</p>
          {loading ? (
            <div className="prev-spinner" />
          ) : failed ? (
            <div role="alert" style={{ textAlign: 'center', padding: '32px 0', fontSize: 16, color: 'var(--ink)' }}>
              <p style={{ margin: '0 0 14px', fontSize: 16, color: 'var(--ink)' }}>Schools could not be loaded</p>
              <button type="button" className="btnT" style={{ minHeight: 44 }} onClick={load}>Try again</button>
            </div>
          ) : filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '32px 0', fontSize: 16, color: 'var(--ink)' }}>
              <p style={{ margin: '0 0 14px', fontSize: 16, color: 'var(--ink)' }}>No schools match. Clear the filters</p>
              <button type="button" className="btnT" style={{ minHeight: 44 }} onClick={clearFilters}>Clear the filters</button>
            </div>
          ) : (
            <>
              <p className="prev-count">
                {filtered.length} school{filtered.length === 1 ? '' : 's'}
              </p>
              <div className="prev-sgrid">
                {filtered.map((s) => <PrevSchoolCard key={s.schoolID} s={s} />)}
              </div>
            </>
          )}
        </div>
      </section>

      {/* "Why choose Smart School" and "What parents say" go here later: the owner will fill them. */}

      {/* ── Partner schools (real logos) ─────────────────── */}
      <section className="prev-section">
        <div className="prev-c">
          <h2 className="prev-h2">Our <span className="u">partner schools</span></h2>
          <p className="prev-sub">{totals?.schools ?? 39} schools keep their fees and seats up to date with us.</p>
        </div>
        {!loading && !failed && <PartnerMarquee schools={schools} />}
      </section>

      {/* ── CTA ──────────────────────────────────────────── */}
      <section className="prev-section">
        <div className="prev-c">
          <div className="prev-cta">
            <div>
              <h2>Ready to find <span className="o">the right school?</span></h2>
              <p>Free for parents, kept up to date by the schools.</p>
            </div>
            <Link href="#schools" className="btnT">Browse the schools <ArrowRight size={18} /></Link>
          </div>
        </div>
      </section>

      {/* Footer lives on the home page only */}
      <PrevFooter />
    </>
  )
}
