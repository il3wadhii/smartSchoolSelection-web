'use client'

import { Fragment, useState, useEffect, useRef, Suspense } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { authAPI } from '@/lib/api'
import { useAuth } from '@/contexts/AuthContext'
import { useI18n } from '@/i18n/I18nProvider'
import { Eye, EyeOff } from 'lucide-react'

// Renders "text <tag>inner</tag> text": the translator keeps one whole sentence, the tag marks the link.
function rich(s: string, tags: Record<string, (inner: string) => React.ReactNode>): React.ReactNode[] {
  const out: React.ReactNode[] = []
  const re = /<(\w+)>(.*?)<\/\1>/g
  let last = 0
  let i = 0
  let m: RegExpExecArray | null
  while ((m = re.exec(s))) {
    if (m.index > last) out.push(s.slice(last, m.index))
    const f = tags[m[1]]
    out.push(<Fragment key={i++}>{f ? f(m[2]) : m[2]}</Fragment>)
    last = m.index + m[0].length
  }
  if (last < s.length) out.push(s.slice(last))
  return out
}

function LoginInner() {
  const { t } = useI18n()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const emailRef = useRef<HTMLInputElement>(null)

  const router = useRouter()
  const sp = useSearchParams()
  const { login, isAuthenticated } = useAuth()
  const nextUrl = sp.get('next') || '/preview'

  useEffect(() => {
    if (isAuthenticated) router.push(nextUrl)
  }, [isAuthenticated, router, nextUrl])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      if (!email || !password) throw new Error(t('auth.login.errFillAll'))
      const r = await authAPI.login(email, password)
      if (r.success && r.data) {
        login(r.data.accessToken, r.data.user)
        router.push(nextUrl)
      } else {
        throw new Error(r.message || t('auth.login.errLoginFailed')) // r.message comes from the API: left as received
      }
    } catch (err: any) {
      // the API's own message (err.response.data.message / r.message) is left as received
      setError(err.response?.data?.message || err.message || t('auth.login.errFallback'))
      emailRef.current?.focus()
    } finally {
      setLoading(false)
    }
  }

  const signupHref = `/preview/signup${nextUrl !== '/preview' ? `?next=${encodeURIComponent(nextUrl)}` : ''}`

  return (
    <section className="prev-section" style={{ minHeight: '68vh', display: 'flex', alignItems: 'center' }}>
      <div className="prev-c" style={{ maxWidth: 440 }}>
        <div style={{ textAlign: 'center', marginBottom: 18 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png?v=2" alt={t('auth.login.logoAlt')} width={56} height={56} fetchPriority="high" style={{ width: 56, height: 56, borderRadius: 14, margin: '0 auto 12px' }} />
          <h1 className="prev-h2" style={{ margin: 0 }}>{t('auth.login.title')}</h1>
          <p className="prev-sub" style={{ margin: '6px auto 0' }}>{t('auth.login.subtitle')}</p>
        </div>

        <div className="prev-authcard">
          {error && <div className="prev-autherr" role="alert">{error}</div>}
          <form onSubmit={submit} noValidate>
            <label className="prev-flabel" htmlFor="login-email">{t('auth.login.email')}</label>
            <input ref={emailRef} id="login-email" name="email" className="prev-input" type="email" inputMode="email" autoComplete="email" spellCheck={false} autoCapitalize="none" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={t('auth.login.emailPlaceholder')} aria-invalid={!!error && !email} />

            <label className="prev-flabel" htmlFor="login-password" style={{ marginTop: 14 }}>{t('auth.login.password')}</label>
            <div style={{ position: 'relative' }}>
              <input id="login-password" name="password" className="prev-input" type={show ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder={t('auth.login.passwordPlaceholder')} style={{ paddingInlineEnd: 50 }} aria-invalid={!!error && !password} />
              <button type="button" className="prev-pwtoggle" onClick={() => setShow((s) => !s)} aria-pressed={show} aria-label={show ? t('auth.login.hidePassword') : t('auth.login.showPassword')}>
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <button type="submit" className="btnT" disabled={loading} style={{ width: '100%', justifyContent: 'center', marginTop: 18 }}>
              {loading ? t('auth.login.submitting') : t('auth.login.submit')}
            </button>
          </form>

          <p style={{ textAlign: 'center', fontSize: 16, color: 'var(--muted)', marginTop: 16 }}>
            {rich(t('auth.login.newHere'), { a: (c) => <Link href={signupHref} style={{ color: 'var(--teal)', fontWeight: 700 }}>{c}</Link> })}
          </p>
        </div>
      </div>
    </section>
  )
}

export default function PreviewLogin() {
  return <Suspense><LoginInner /></Suspense>
}
