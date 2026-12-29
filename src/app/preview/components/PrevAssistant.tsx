'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { assistantAPI, AssistantMessage, AssistantSchool } from '@/lib/api'
import { useAuth } from '@/contexts/AuthContext'
import { useI18n } from '@/i18n/I18nProvider'
import { getBrowserLocation, UserLocation } from '@/lib/geo'
import { num } from '../lib/cost'
import { MessageCircle, X, Send, Bot, Lock, ExternalLink, MapPin } from 'lucide-react'

const NEAR_KEYWORDS = /\b(near|nearest|closest|nearby|close to)\b|قريب|أقرب|بالقرب/i

// Brand-styled, DB-accurate table for schools mentioned in a reply.
function SchoolsTable({ schools, grade }: { schools: AssistantSchool[]; grade?: string | null }) {
  const { isAuthenticated } = useAuth()
  const { t } = useI18n()
  const hasDistance = schools.some((s) => s.distanceKm !== null && s.distanceKm !== undefined)
  const kwd = (v: number) => `${num(v)} ${t('common.kwd')}`
  const acct = (
    <Link href="/preview/login" className="acct"><Lock size={11} /> {t('assist.account')}</Link>
  )
  const feeCell = (s: AssistantSchool) => {
    if (!isAuthenticated) return acct
    if (grade && s.fees != null) return kwd(s.fees)
    if (s.feeRange) return `${kwd(s.feeRange.min)} – ${kwd(s.feeRange.max)}`
    return '—'
  }
  const seatCell = (s: AssistantSchool) => {
    if (!isAuthenticated) return acct
    const value = grade ? s.seats : s.totalSeats
    if (value === null || value === undefined) return '—'
    if (value === 0) return <span style={{ color: 'var(--oranged)', fontWeight: 700 }}>{t('assist.full')}</span>
    return <span style={{ color: 'var(--teald)', fontWeight: 700 }}>{value}</span>
  }
  return (
    <div className="prev-assist-table">
      <table>
        <thead>
          <tr>
            <th>{t('assist.col.school')}</th>
            {hasDistance && <th>{t('assist.col.distance')}</th>}
            <th>{grade ? t('assist.col.feesGrade', { grade }) : t('assist.col.fees')}</th>
            <th>{grade ? t('assist.col.seatsGrade', { grade }) : t('assist.col.seats')}</th>
          </tr>
        </thead>
        <tbody>
          {schools.map((s) => (
            <tr key={s.schoolID}>
              <td>
                <Link href={`/preview/schools/${s.schoolID}`} className="nm">
                  {s.schoolName} <ExternalLink size={11} />
                </Link>
                <span className="sub">{s.area} · {s.system}</span>
              </td>
              {hasDistance && <td>{s.distanceKm != null ? t('assist.km', { km: s.distanceKm }) : '—'}</td>}
              <td>{feeCell(s)}</td>
              <td>{seatCell(s)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function PrevAssistant() {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<AssistantMessage[]>([])
  const [input, setInput] = useState('')
  const [thinking, setThinking] = useState(false)
  const [error, setError] = useState('')
  const [userLoc, setUserLoc] = useState<UserLocation | null>(null)
  const [locating, setLocating] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  const suggestions = [t('assist.sugg1'), t('assist.sugg2'), t('assist.sugg3')]

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, thinking])

  const requestLocation = async (): Promise<UserLocation | null> => {
    setLocating(true)
    try {
      const loc = await getBrowserLocation()
      setUserLoc(loc)
      setError('')
      return loc
    } catch {
      setError(t('assist.errLocation'))
      return null
    } finally {
      setLocating(false)
    }
  }

  const send = async (text: string) => {
    const message = text.trim()
    if (!message || thinking) return
    setError('')
    setInput('')

    let loc = userLoc
    if (!loc && NEAR_KEYWORDS.test(message)) {
      loc = await requestLocation()
    }

    const newMessages: AssistantMessage[] = [...messages, { role: 'user', content: message }]
    setMessages(newMessages)
    setThinking(true)
    try {
      const res = await assistantAPI.chat(message, messages.slice(-8), loc)
      if (res.success && res.data?.reply) {
        setMessages([
          ...newMessages,
          { role: 'assistant', content: res.data.reply, schools: res.data.schools || [], grade: res.data.grade },
        ])
      } else {
        setError(res.message || t('assist.errNoAnswer'))
      }
    } catch (err: any) {
      setError(
        err.response?.status === 503
          ? t('assist.errOffline')
          : t('assist.errFailed')
      )
    } finally {
      setThinking(false)
    }
  }

  return (
    <>
      {!open && (
        <button type="button" className="prev-assist-fab" onClick={() => setOpen(true)} aria-label={t('assist.fab')} aria-haspopup="dialog">
          <MessageCircle size={24} />
        </button>
      )}

      {open && (
        <div className="prev-assist-panel" role="dialog" aria-label={t('assist.title')} onKeyDown={(e) => { if (e.key === 'Escape') setOpen(false) }}>
          <div className="prev-assist-head">
            <div className="who">
              <span className="ic"><Bot size={18} /></span>
              <div>
                <b>{t('assist.title')}</b>
                <small>{t('assist.subtitle')}</small>
              </div>
            </div>
            <div className="acts">
              <button
                type="button"
                aria-pressed={!!userLoc}
                onClick={() => (userLoc ? setUserLoc(null) : requestLocation())}
                className={`loc${userLoc ? ' on' : ''}${locating ? ' pulse' : ''}`}
                title={userLoc ? t('assist.locOn') : t('assist.locOff')}
                aria-label={t('assist.shareLocation')}
              >
                <MapPin size={16} />
              </button>
              <button type="button" onClick={() => setOpen(false)} aria-label={t('assist.close')}><X size={18} /></button>
            </div>
          </div>

          <div className="prev-assist-body" aria-live="polite" aria-relevant="additions">
            {messages.length === 0 && (
              <div className="prev-assist-intro">
                <p>{t('assist.intro')}</p>
                {suggestions.map((s) => (
                  <button key={s} type="button" onClick={() => send(s)} className="sugg">{s}</button>
                ))}
              </div>
            )}

            {messages.map((m, i) => (
              <div key={i} className={`prev-assist-row ${m.role}`}>
                <div className="bubble">
                  <span style={{ whiteSpace: 'pre-wrap' }}>{m.content}</span>
                  {m.role === 'assistant' && m.schools && m.schools.length > 0 && (
                    <SchoolsTable schools={m.schools} grade={m.grade} />
                  )}
                </div>
              </div>
            ))}

            {thinking && (
              <div className="prev-assist-row assistant">
                <div className="bubble dots" aria-label={t('assist.typing')}><i /><i /><i /></div>
              </div>
            )}

            {error && <p className="prev-assist-err" role="alert">{error}</p>}
            <div ref={bottomRef} />
          </div>

          <form className="prev-assist-input" onSubmit={(e) => { e.preventDefault(); send(input) }}>
            <input
              name="question"
              aria-label={t('assist.question')}
              autoComplete="off"
              enterKeyHint="send"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t('assist.placeholder')}
              maxLength={1000}
            />
            <button type="submit" disabled={thinking || !input.trim()} aria-label={t('assist.send')}><Send size={16} /></button>
          </form>
        </div>
      )}
    </>
  )
}
