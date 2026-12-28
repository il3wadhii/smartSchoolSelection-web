'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

// LOOK 1 of the Coming-soon mock-up: request form, "Request received", "Enter your code",
// and "Enter your code" with an error. URL: #code = code step, no hash = request form.
type Step = 'request' | 'received' | 'code'

const COPY = {
  lead: 'A free guide for parents in Kuwait to find and compare private schools and nurseries',
  requestErrInvalid: 'Please enter your name and a valid email address.',
  requestErrDown: 'We could not send your request. Check your connection and try again.', // assumption
  codeErr: 'That code was not accepted. Check it and try again, or request a new one',
  codeErrDown: 'We could not check your code. Please try again in a moment.', // assumption
}

function Brand() {
  return (
    <div className="g-brand">
      {/* both marks are in public/; CSS shows the one for the current look */}
      <img className="g-mark g-mark-night" src="/mark-night.svg" alt="" />
      <img className="g-mark g-mark-day" src="/mark-day.svg" alt="" />
      <span className="g-word">Smart School Selection</span>
    </div>
  )
}

export default function GateClient() {
  const [step, setStep] = useState<Step>('request')
  const [busy, setBusy] = useState(false)
  const [requestErr, setRequestErr] = useState('')
  const [codeErr, setCodeErr] = useState('')
  const headingRef = useRef<HTMLHeadingElement>(null)
  const codeRef = useRef<HTMLInputElement>(null)
  const first = useRef(true)

  // URL reflects state: #code opens the code step (also on back/forward).
  useEffect(() => {
    const sync = () => {
      if (window.location.hash === '#code') setStep('code')
      else setStep((s) => (s === 'code' ? 'request' : s))
    }
    sync()
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])

  // Move focus to the new panel heading when the step changes (not on first load).
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    headingRef.current?.focus()
  }, [step])

  const show = useCallback((next: Step) => {
    const url = window.location.pathname + window.location.search + (next === 'code' ? '#code' : '')
    window.history.pushState(null, '', url)
    setRequestErr('')
    setCodeErr('')
    setStep(next)
  }, [])

  async function onRequest(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (busy) return
    const fd = new FormData(e.currentTarget)
    setBusy(true)
    setRequestErr('')
    try {
      const res = await fetch('/gate/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: String(fd.get('name') || '').trim(),
          email: String(fd.get('email') || '').trim(),
          website: String(fd.get('website') || ''),
        }),
      })
      if (res.ok) show('received')
      else if (res.status === 400) setRequestErr(COPY.requestErrInvalid)
      else setRequestErr(COPY.requestErrDown)
    } catch {
      setRequestErr(COPY.requestErrDown)
    } finally {
      setBusy(false)
    }
  }

  async function onRedeem(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (busy) return
    const code = String(new FormData(e.currentTarget).get('code') || '').trim()
    setBusy(true)
    setCodeErr('')
    try {
      const res = await fetch('/gate/redeem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      })
      if (res.ok) {
        window.location.assign('/preview') // full load so the new cookie is sent
        return
      }
      setCodeErr(res.status === 400 || res.status === 429 ? COPY.codeErr : COPY.codeErrDown)
      codeRef.current?.focus()
    } catch {
      setCodeErr(COPY.codeErrDown)
      codeRef.current?.focus()
    }
    setBusy(false)
  }

  const link = (hash: '' | '#code', next: Step) => ({
    href: hash || '#top',
    onClick: (e: React.MouseEvent) => {
      e.preventDefault()
      show(next)
    },
  })

  return (
    <div className="g-frame" id="top">
      <div className="g-bg" aria-hidden="true" />
      <div className="g-dim" aria-hidden="true" />
      <section className={step === 'request' ? 'g-gate' : 'g-gate g-one'} aria-labelledby="g-h">
        {step === 'request' ? (
          <div className="g-copy">
            <Brand />
            <h1 className="g-h1">Coming soon</h1>
            <p className="g-lead">{COPY.lead}</p>
          </div>
        ) : (
          <Brand />
        )}

        {step === 'request' && (
          <div className="g-panel">
            <h2 id="g-h" className="g-h2" tabIndex={-1} ref={headingRef}>Request access</h2>
            <form onSubmit={onRequest} aria-labelledby="g-h">
              <div className="g-field">
                <label htmlFor="g-name">Name (required)</label>
                <input id="g-name" name="name" type="text" autoComplete="name" maxLength={80} required />
              </div>
              <div className="g-field">
                <label htmlFor="g-email">Email (required)</label>
                <input id="g-email" name="email" type="email" autoComplete="email" inputMode="email" maxLength={120} required
                  aria-invalid={requestErr ? true : undefined} aria-describedby={requestErr ? 'g-rerr' : undefined} />
              </div>
              {/* hidden trap for robots: people never see or fill it */}
              <div className="g-trap" aria-hidden="true">
                <label htmlFor="g-web">Leave this empty</label>
                <input id="g-web" name="website" type="text" tabIndex={-1} autoComplete="off" />
              </div>
              {requestErr && <div className="g-err" id="g-rerr" role="alert">{requestErr}</div>}
              <p className="g-note">We will email you a code to enter the site. It is free</p>
              <button className="g-btn g-orange" type="submit" disabled={busy}>Send my request</button>
            </form>
            <a className="g-textlink" {...link('#code', 'code')}>I already have a code</a>
          </div>
        )}

        {step === 'received' && (
          <div className="g-panel" role="status">
            <h2 id="g-h" className="g-h2" tabIndex={-1} ref={headingRef}>Request received</h2>
            <p>We will email a code to the address you gave. If nothing arrives, check your spam folder, then send your request again with the same address</p>
            <a className="g-btn g-ghost g-gap" {...link('#code', 'code')}>Enter your code</a>
          </div>
        )}

        {step === 'code' && (
          <div className="g-panel">
            <h2 id="g-h" className="g-h2" tabIndex={-1} ref={headingRef}>Enter your code</h2>
            <form onSubmit={onRedeem} aria-labelledby="g-h">
              <div className="g-field">
                <label htmlFor="g-code">One-time code (required)</label>
                <p className="g-hint" id="g-chint">Use the code from our email</p>
                <input id="g-code" name="code" type="text" autoComplete="one-time-code" autoCapitalize="characters"
                  spellCheck={false} required ref={codeRef}
                  aria-invalid={codeErr ? true : undefined}
                  aria-describedby={codeErr ? 'g-chint g-cerr' : 'g-chint'} />
              </div>
              {codeErr && (
                <div className="g-err" id="g-cerr" role="alert">
                  {codeErr}
                  {codeErr === COPY.codeErr && (
                    <a className="g-textlink g-block" {...link('', 'request')}>Request a new code</a>
                  )}
                </div>
              )}
              <button className="g-btn g-orange" type="submit" disabled={busy}>Enter the site</button>
            </form>
            <a className="g-textlink" {...link('', 'request')}>Back to request access</a>
          </div>
        )}
      </section>
    </div>
  )
}
