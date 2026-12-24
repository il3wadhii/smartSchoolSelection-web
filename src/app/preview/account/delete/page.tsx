'use client'

import { useState } from 'react'
import Link from 'next/link'
import axios from 'axios'
import Cookies from 'js-cookie'
import { API_URL } from '@/lib/api'
import { auth } from '@/lib/auth'
import { useAuth } from '@/contexts/AuthContext'

const LOCAL_KEYS = ['family_children_v1', 'family_import_snooze_v1', 'saved_school_ids']
const HERE = '/preview/account/delete'

export default function PreviewDeleteAccount() {
  const { isAuthenticated, isLoading } = useAuth()
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!password) { setError('Enter your password to confirm.'); return }
    setLoading(true)
    setError('')
    try {
      const token = Cookies.get('user_token')
      const r = await axios.delete(`${API_URL}/api/auth/account`, {
        data: { password },
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        timeout: 15000,
      })
      if (r.data?.data?.deleted === true || r.data?.deleted === true || r.data?.success) {
        auth.clearAuth()
        try { LOCAL_KEYS.forEach((k) => localStorage.removeItem(k)) } catch {}
        window.location.href = '/preview'
        return
      }
      setError('We could not delete your account. Please try again.')
    } catch (err: any) {
      const status = err?.response?.status
      if (status === 403) setError('That password is not correct. Please try again.')
      else if (status === 401) setError('Your session has expired. Please sign in again.')
      else setError('We could not delete your account. Please try again in a moment.')
    } finally {
      setLoading(false)
    }
  }

  if (isLoading) {
    return <div className="prev-c" style={{ paddingTop: 30 }}><div className="prev-spinner" /></div>
  }

  if (!isAuthenticated) {
    return (
      <section className="prev-section" style={{ minHeight: '60vh', display: 'flex', alignItems: 'center' }}>
        <div className="prev-c" style={{ maxWidth: 480 }}>
          <div className="prev-authcard">
            <h1 className="prev-h2" style={{ margin: 0 }}>Delete my account</h1>
            <p className="prev-sub" style={{ margin: '10px 0 18px' }}>Please sign in first. We need to know it is you before we delete anything.</p>
            <Link href={`/preview/login?next=${encodeURIComponent(HERE)}`} className="btnT" style={{ minHeight: 44, justifyContent: 'center' }}>Sign in to continue</Link>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="prev-section" style={{ minHeight: '60vh', display: 'flex', alignItems: 'center' }}>
      <div className="prev-c" style={{ maxWidth: 480 }}>
        <div className="prev-authcard">
          <h1 className="prev-h2" style={{ margin: 0 }}>Delete my account</h1>
          <p className="prev-sub" style={{ margin: '10px 0 8px' }}>This permanently deletes:</p>
          <ul style={{ margin: '0 0 12px', paddingLeft: 20, fontSize: 16, lineHeight: 1.6 }}>
            <li>your profile</li>
            <li>your children entries</li>
            <li>your seat alerts</li>
            <li>your reviews</li>
          </ul>
          <p style={{ fontSize: 16, margin: '0 0 16px' }}>Our nightly backups may keep a copy for up to 14 days, then it is gone. This cannot be undone.</p>

          {error && <div className="prev-autherr" role="alert">{error}</div>}
          <form onSubmit={submit} noValidate>
            <label className="prev-flabel" htmlFor="del-password">Your password</label>
            <input id="del-password" name="password" className="prev-input" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Your password…" aria-invalid={!!error} />
            <button type="submit" className="btnT" disabled={loading} style={{ width: '100%', minHeight: 44, justifyContent: 'center', marginTop: 18 }}>
              {loading ? 'Deleting…' : 'Delete my account'}
            </button>
          </form>
          <p style={{ textAlign: 'center', fontSize: 16, marginTop: 16 }}>
            <Link href="/preview" style={{ color: 'var(--teal)', fontWeight: 700 }}>Keep my account</Link>
          </p>
        </div>
      </div>
    </section>
  )
}
