'use client'

import { Fragment, useState, useEffect, useRef, Suspense } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { authAPI } from '@/lib/api'
import { useAuth } from '@/contexts/AuthContext'
import { useI18n } from '@/i18n/I18nProvider'
import { Eye, EyeOff } from 'lucide-react'

// Renders "text <tag>inner</tag> text": the translator keeps one whole sentence, the tags mark links / emphasis.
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

function SignupInner() {
  const { t } = useI18n()
  const [form, setForm] = useState({ name: '', lastName: '', email: '', phone: '', gender: '', password: '', confirmPassword: '' })
  const [show, setShow] = useState(false)
  const [agreed, setAgreed] = useState(false)
  const [consentErr, setConsentErr] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const firstRef = useRef<HTMLInputElement>(null)
  const consentRef = useRef<HTMLInputElement>(null)

  const router = useRouter()
  const sp = useSearchParams()
  const { login, isAuthenticated } = useAuth()
  const nextUrl = sp.get('next') || '/preview'

  useEffect(() => {
    if (isAuthenticated) router.push(nextUrl)
  }, [isAuthenticated, router, nextUrl])

  // Warn before leaving a half-filled form.
  const dirty = !done && Object.values(form).some(Boolean)
  useEffect(() => {
    if (!dirty) return
    const h = (e: BeforeUnloadEvent) => { e.preventDefault() }
    window.addEventListener('beforeunload', h)
    return () => window.removeEventListener('beforeunload', h)
  }, [dirty])

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }))

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setConsentErr('')
    // Phone and gender stay required: the API (authRoutes.js POST /register) rejects a sign-up without them.
    if (!form.name || !form.lastName || !form.email || !form.phone || !form.gender || !form.password) {
      setError(t('auth.signup.errFillAll')); firstRef.current?.focus(); return
    }
    if (form.password !== form.confirmPassword) { setError(t('auth.signup.errMismatch')); return }
    if (!agreed) {
      setConsentErr(t('auth.signup.errConsent'))
      consentRef.current?.focus()
      return
    }
    setLoading(true)
    try {
      const res = await authAPI.register({ name: form.name, lastName: form.lastName, email: form.email, phone: form.phone, gender: form.gender, password: form.password })
      if (!res.success) throw new Error(res.message || t('auth.signup.errRegisterFailed')) // res.message comes from the API: left as received
      const loginRes = await authAPI.login(form.email, form.password)
      if (loginRes.success && loginRes.data) {
        setDone(true)
        login(loginRes.data.accessToken, loginRes.data.user)
        router.push(nextUrl)
      } else {
        setDone(true)
        router.push('/preview/login')
      }
    } catch (err: any) {
      // the API's own messages (data.errors, data.message) are left as received
      const apiErrors = err.response?.data?.data?.errors
      setError(Array.isArray(apiErrors) ? apiErrors.join('. ') : err.response?.data?.message || err.message || t('auth.signup.errFallback'))
    } finally {
      setLoading(false)
    }
  }

  const loginHref = `/preview/login${nextUrl !== '/preview' ? `?next=${encodeURIComponent(nextUrl)}` : ''}`

  return (
    <section className="prev-section" style={{ paddingTop: 30 }}>
      <div className="prev-c" style={{ maxWidth: 460 }}>
        <div style={{ textAlign: 'center', marginBottom: 18 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png?v=2" alt={t('auth.signup.logoAlt')} width={56} height={56} fetchPriority="high" style={{ width: 56, height: 56, borderRadius: 14, margin: '0 auto 12px' }} />
          <h1 className="prev-h2" style={{ margin: 0 }}>{rich(t('auth.signup.title'), { u: (c) => <span className="u">{c}</span> })}</h1>
          <p style={{ fontSize: 16, color: 'var(--ink)', margin: '10px 0 0' }}>{t('auth.signup.subtitle')}</p>
        </div>

        <div className="prev-authcard">
          {error && <div className="prev-autherr" role="alert">{error}</div>}
          <form onSubmit={submit} noValidate>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div><label className="prev-flabel" htmlFor="su-name">{t('auth.signup.firstName')}</label><input ref={firstRef} id="su-name" name="given-name" autoComplete="given-name" className="prev-input" value={form.name} onChange={set('name')} placeholder={t('auth.signup.firstNamePlaceholder')} /></div>
              <div><label className="prev-flabel" htmlFor="su-last">{t('auth.signup.lastName')}</label><input id="su-last" name="family-name" autoComplete="family-name" className="prev-input" value={form.lastName} onChange={set('lastName')} placeholder={t('auth.signup.lastNamePlaceholder')} /></div>
            </div>
            <label className="prev-flabel" htmlFor="su-email" style={{ marginTop: 14 }}>{t('auth.signup.email')}</label>
            <input id="su-email" name="email" className="prev-input" type="email" inputMode="email" autoComplete="email" spellCheck={false} autoCapitalize="none" value={form.email} onChange={set('email')} placeholder={t('auth.signup.emailPlaceholder')} />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 14 }}>
              <div><label className="prev-flabel" htmlFor="su-phone">{t('auth.signup.phone')}</label><input id="su-phone" name="tel" type="tel" inputMode="tel" autoComplete="tel" className="prev-input" value={form.phone} onChange={set('phone')} placeholder={t('auth.signup.phonePlaceholder')} /></div>
              <div><label className="prev-flabel" htmlFor="su-gender">{t('auth.signup.gender')}</label>
                <select id="su-gender" name="sex" autoComplete="sex" className="prev-input" value={form.gender} onChange={set('gender')}>
                  <option value="">{t('auth.signup.genderSelect')}</option><option value="male">{t('auth.signup.genderMale')}</option><option value="female">{t('auth.signup.genderFemale')}</option>
                </select>
              </div>
            </div>
            <label className="prev-flabel" htmlFor="su-password" style={{ marginTop: 14 }}>{t('auth.signup.password')}</label>
            <div style={{ position: 'relative' }}>
              <input id="su-password" name="new-password" className="prev-input" type={show ? 'text' : 'password'} autoComplete="new-password" aria-describedby="su-pw-hint" value={form.password} onChange={set('password')} style={{ paddingInlineEnd: 50 }} />
              <button type="button" className="prev-pwtoggle" onClick={() => setShow((s) => !s)} aria-pressed={show} aria-label={show ? t('auth.signup.hidePassword') : t('auth.signup.showPassword')}>
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            <p id="su-pw-hint" style={{ fontSize: 16, color: 'var(--muted)', margin: '5px 0 0' }}>{t('auth.signup.passwordHint')}</p>
            <label className="prev-flabel" htmlFor="su-confirm" style={{ marginTop: 14 }}>{t('auth.signup.confirmPassword')}</label>
            <input id="su-confirm" name="confirm-password" className="prev-input" type={show ? 'text' : 'password'} autoComplete="new-password" value={form.confirmPassword} onChange={set('confirmPassword')} />

            <div className="prev-consent">
              <input
                ref={consentRef}
                id="su-consent"
                name="consent"
                type="checkbox"
                checked={agreed}
                onChange={(e) => { setAgreed(e.target.checked); if (e.target.checked) setConsentErr('') }}
                aria-required="true"
                aria-invalid={!!consentErr}
                aria-describedby={consentErr ? 'su-consent-err' : undefined}
              />
              <label htmlFor="su-consent">
                {rich(t('auth.signup.consent'), {
                  terms: (c) => <Link href="/preview/terms" target="_blank" rel="noopener">{c}</Link>,
                  privacy: (c) => <Link href="/preview/privacy" target="_blank" rel="noopener">{c}</Link>,
                })}
              </label>
            </div>
            {consentErr && <p id="su-consent-err" className="prev-consent-err" role="alert">{consentErr}</p>}

            <button type="submit" className="btnO" disabled={loading} style={{ width: '100%', justifyContent: 'center', marginTop: 18 }}>
              {loading ? t('auth.signup.submitting') : t('auth.signup.submit')}
            </button>
          </form>

          <p style={{ textAlign: 'center', fontSize: 16, color: 'var(--muted)', marginTop: 16 }}>
            {rich(t('auth.signup.haveAccount'), { a: (c) => <Link href={loginHref} style={{ color: 'var(--teal)', fontWeight: 700 }}>{c}</Link> })}
          </p>
        </div>
      </div>
    </section>
  )
}

export default function PreviewSignup() {
  return <Suspense><SignupInner /></Suspense>
}
