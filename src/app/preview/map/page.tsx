'use client'

import { useEffect, useMemo, useState } from 'react'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { readFilters, writeFilters } from '../lib/urlState'
import { useRouter } from 'next/navigation'
import { schoolsAPI, getImageUrl } from '@/lib/api'
import { School } from '@/types'
import type { MapBounds } from '@/components/SchoolMap'
import { matchesGradeFilter, GradeFilterKey, GRADE_CHIPS } from '@/lib/stages'
import { Search, LocateFixed, Loader2, Check } from 'lucide-react'

const SchoolMap = dynamic(() => import('@/components/SchoolMap'), {
  ssr: false,
  loading: () => (
    <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="prev-spinner" style={{ margin: 0 }} />
    </div>
  ),
})

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase()
}

export default function PreviewMap() {
  const router = useRouter()
  const [schools, setSchools] = useState<School[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [grade, setGrade] = useState<GradeFilterKey | null>(null)
  const [seatsOnly, setSeatsOnly] = useState(false)
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [, setBounds] = useState<MapBounds | null>(null)
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null)
  const [locating, setLocating] = useState(false)
  const [locMsg, setLocMsg] = useState('')
  const [urlReady, setUrlReady] = useState(false)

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

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const res = await schoolsAPI.list(1, 200)
        if (!cancelled && res.success && res.data) setSchools(res.data.schools || [])
      } catch {
        /* prototype */
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => { cancelled = true }
  }, [])

  const filtered = useMemo(
    () =>
      schools.filter((s) => {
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
      }),
    [schools, grade, search, seatsOnly]
  )

  // Locate me: only after a click, and only with the browser's own location
  // (the browser asks the visitor for permission). The position stays in this
  // page — it is never sent to us or to any other service. The old fallback
  // that looked up an approximate position through a third-party IP service
  // (ipwho.is) was removed for privacy.
  const flash = (m: string) => { setLocMsg(m); setTimeout(() => setLocMsg(''), 6000) }
  const handleLocate = () => {
    const canGps = typeof navigator !== 'undefined' && 'geolocation' in navigator && window.isSecureContext
    if (!canGps) { flash('Your browser cannot share its location on this page.'); return }
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => { setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }); setLocating(false); flash('Showing your location') },
      () => { setLocating(false); flash('Couldn’t get your location. Allow location access in your browser and try again.') },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 120000 }
    )
  }

  return (
    <section className="prev-section" style={{ paddingTop: 26 }}>
      <div className="prev-c">
        <h2 className="prev-h2">Explore schools on the <span className="u">map</span></h2>
        <p className="prev-sub">Pan and zoom to find schools near you — tap a pin or a card for details.</p>

        <div className="prev-filterbar" style={{ display: 'flex', gap: 10 }}>
          <label className="prev-search" htmlFor="map-search">
            <Search size={17} aria-hidden="true" />
            <input id="map-search" name="q" type="search" className="prev-input" placeholder="Search schools or areas, e.g. Salwa…" value={search} onChange={(e) => setSearch(e.target.value)} autoComplete="off" spellCheck={false} enterKeyHint="search" aria-label="Search schools or areas" />
          </label>
        </div>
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

        <div className="prev-maprow">
          <div className="prev-maplist">
            <p style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--muted)' }} aria-live="polite">{filtered.length} schools</p>
            {filtered.map((s) => {
              const logo = getImageUrl(s.schoolImgURL)
              return (
                <Link
                  key={s.schoolID}
                  href={`/preview/schools/${s.schoolID}`}
                  className={`prev-maplistcard ${selectedId === s.schoolID ? 'sel' : ''}`}
                  onMouseEnter={() => setSelectedId(s.schoolID)}
                  onFocus={() => setSelectedId(s.schoolID)}
                  style={{ color: 'inherit', textDecoration: 'none' }}
                >
                  {logo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={logo} alt="" width={46} height={46} loading="lazy" decoding="async" />
                  ) : (
                    <span className="mono">{initials(s.schoolName)}</span>
                  )}
                  <div>
                    <div className="nm">{s.schoolName}</div>
                    <div className="meta">{s.Area}{s.system ? ` · ${s.system}` : ''}</div>
                    {s.seatsPublished && (
                      <span className="prev-seatbadge"><Check size={11} /> Seats available</span>
                    )}
                  </div>
                </Link>
              )
            })}
          </div>

          <div className="prev-mapwrap">
            {locMsg && <div className="prev-locmsg" role="status">{locMsg}</div>}
            {!loading && (
              <SchoolMap
                schools={filtered}
                selectedId={selectedId}
                onSelect={setSelectedId}
                onOpen={(id) => router.push(`/preview/schools/${id}`)}
                onBoundsChange={setBounds}
                userLocation={userLocation}
              />
            )}
            <button className="btnT prev-locate" onClick={handleLocate} disabled={locating} aria-label="Show my current location">
              {locating ? <Loader2 size={16} className="animate-spin" /> : <LocateFixed size={16} />}
              {userLocation ? 'My location' : 'Locate me'}
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
