'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useSaved } from '@/contexts/SavedContext'
import { schoolsAPI } from '@/lib/api'
import { School } from '@/types'
import PrevSchoolCard from '../components/PrevSchoolCard'
import { Heart, Bell, BellRing } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { useSeatAlerts } from '../lib/seatAlerts'
import { useI18n } from '@/i18n/I18nProvider'

// A translated text may mark parts with *asterisks*. Mode 'u' = underlined, 'b' = bold ink.
function marked(text: string, mode: 'u' | 'b'): React.ReactNode[] {
  return text.split(/\*(.+?)\*/g).map((p, i) => {
    if (i % 2 === 0) return p
    return mode === 'u' ? <span key={i} className="u">{p}</span> : <b key={i} style={{ color: 'var(--ink)' }}>{p}</b>
  })
}

export default function PreviewSaved() {
  const { t, lang } = useI18n()
  const { savedIds } = useSaved()
  const { isAuthenticated } = useAuth()
  const seat = useSeatAlerts(isAuthenticated)
  const [schools, setSchools] = useState<School[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const res = await schoolsAPI.list(1, 200, lang)
        if (!cancelled && res.success && res.data) setSchools(res.data.schools || [])
      } catch {
        /* prototype */
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => { cancelled = true }
  }, [lang])

  const saved = useMemo(() => schools.filter((s) => savedIds.includes(s.schoolID)), [schools, savedIds])

  if (loading) {
    return <div className="prev-c"><div className="prev-spinner" /></div>
  }

  return (
    <section className="prev-section" style={{ paddingTop: 26 }}>
      <div className="prev-c">
        <h2 className="prev-h2">{marked(t('saved.title'), 'u')}</h2>
        {saved.length === 0 ? (
          <div className="prev-stub">
            <span className="ic"><Heart size={30} /></span>
            <h3 className="ff" style={{ fontSize: 18, fontWeight: 700 }}>{t('saved.empty.title')}</h3>
            <p className="prev-sub">{t('saved.empty.text')}</p>
            <Link href="/preview#schools" className="btnT">{t('saved.empty.cta')}</Link>
          </div>
        ) : (
          <>
            <p className="prev-sub" style={{ marginBottom: 22 }}>{t('saved.count', { count: saved.length })}</p>
            <div className="prev-sgrid">
              {saved.map((s) => <PrevSchoolCard key={s.schoolID} s={s} />)}
            </div>
          </>
        )}

        {isAuthenticated && <SeatAlertList seat={seat} />}
      </div>
    </section>
  )
}

function SeatAlertList({ seat }: { seat: ReturnType<typeof useSeatAlerts> }) {
  const { t, d } = useI18n()
  const { alerts, remove, toggle, busy } = seat
  const statusText = (a: (typeof alerts)[number]) => {
    const hasSpots = a.availableSpots != null
    if (a.isActive) {
      return a.availableSpots && a.availableSpots > 0
        ? t('saved.alert.openNow', { count: a.availableSpots })
        : t('saved.alert.watching')
    }
    const date = a.notifiedOn ? d(new Date(a.notifiedOn), { day: 'numeric', month: 'short' }) : ''
    if (a.notifiedOn) {
      return hasSpots
        ? t('saved.alert.seatOpenedEmailedOpen', { date, count: a.availableSpots as number })
        : t('saved.alert.seatOpenedEmailed', { date })
    }
    return hasSpots
      ? t('saved.alert.seatOpenedOpen', { count: a.availableSpots as number })
      : t('saved.alert.seatOpened')
  }
  return (
    <div className="prev-alerts">
      <h3>{t('saved.alerts.title')}</h3>
      <p>{t('saved.alerts.intro')}</p>
      {alerts.length === 0 ? (
        <div className="prev-card" style={{ color: 'var(--muted)', fontSize: 15 }}>
          {marked(t('saved.alerts.none'), 'b')}
        </div>
      ) : alerts.map((a) => (
        <div key={a.alertID} className={`prev-card prev-alert${a.isActive ? '' : ' done'}`}>
          <span className="ic" aria-hidden="true">{a.isActive ? <Bell size={18} /> : <BellRing size={18} />}</span>
          <div className="tx">
            <Link href={`/preview/schools/${a.schoolID}?tab=fees`}>{a.schoolName} · {a.grade}</Link>
            <small>{statusText(a)}</small>
          </div>
          <div className="act">
            {!a.isActive && (
              <button type="button" className="again" disabled={!!busy} onClick={() => toggle(a.schoolID, a.grade)}>{t('saved.alert.watchAgain')}</button>
            )}
            <button type="button" disabled={busy === `id:${a.alertID}`} onClick={() => remove(a.alertID)} aria-label={t('saved.alert.removeAria', { school: a.schoolName, grade: a.grade })}>{t('saved.alert.remove')}</button>
          </div>
        </div>
      ))}
    </div>
  )
}
