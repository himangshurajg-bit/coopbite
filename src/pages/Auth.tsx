import { useState } from 'react'
import { Smartphone, ShieldCheck, Loader2, ArrowLeft } from 'lucide-react'
import { useApp } from '../store/AppStore'
import { DEMO_OTP } from '../data/serviceAreas'

const KEY = 'delivo91:auth'

export function isAuthed(): boolean {
  try { return localStorage.getItem(KEY) === 'yes' } catch { return false }
}
export function setAuthed(v: boolean) {
  try { v ? localStorage.setItem(KEY, 'yes') : localStorage.removeItem(KEY) } catch {}
}

// Phone OTP sign-in (mock adapter — real provider in production, Spec 01/02)
export default function Auth() {
  const { go, showToast } = useApp()
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState('')
  const [step, setStep] = useState<'phone' | 'otp'>('phone')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [cooldown, setCooldown] = useState(0)

  const requestOtp = async () => {
    setError(null)
    if (!/^[6-9]\d{9}$/.test(phone.trim())) { setError('Enter a valid 10-digit Indian mobile number (starts 6-9).'); return }
    setBusy(true)
    await new Promise(r => setTimeout(r, 700))
    setBusy(false)
    setStep('otp')
    setCooldown(30)
    const t = setInterval(() => { setCooldown(c => { if (c <= 1) { clearInterval(t); return 0 } return c - 1 }) }, 1000)
  }

  const verify = async () => {
    setError(null); setBusy(true)
    await new Promise(r => setTimeout(r, 600))
    setBusy(false)
    // Mock: any 4-digit matching DEMO_OTP passes. Also accept the on-screen demo code.
    if (otp.trim() !== DEMO_OTP) { setError(`Incorrect OTP. Demo OTP is ${DEMO_OTP} (mock — wire a real OTP provider in production).`); return }
    setAuthed(true)
    showToast('Signed in — welcome to Delivo 91!')
    go('home')
  }

  return (
    <main className="page narrow">
      <button className="back" onClick={() => go('home')}><ArrowLeft size={16} /> Back</button>
      <section className="panel auth-panel">
        <div className="brand-mark big">91</div>
        <h1>Welcome to Delivo 91</h1>
        <p className="muted">Good food. Delivered to you. Sign in with your phone — we&apos;ll keep your cart and orders here.</p>

        {step === 'phone' ? (
          <>
            <label className="field">Mobile number
              <span className="phone-row"><span className="phone-prefix">+91</span>
                <input inputMode="numeric" placeholder="98765 43210" value={phone} onChange={e => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))} />
              </span>
            </label>
            <p className="muted tiny">By continuing you agree to Delivo 91 Terms and Privacy Policy. Demo build — no real SMS is sent.</p>
            {error && <p className="error">{error}</p>}
            <button className="btn-primary wide" onClick={requestOtp} disabled={busy}>{busy ? <><Loader2 size={16} className="spin" /> Sending OTP…</> : <><Smartphone size={16} /> Send OTP</>}</button>
          </>
        ) : (
          <>
            <label className="field">Enter OTP sent to +91 {phone}
              <input inputMode="numeric" placeholder={`Demo: ${DEMO_OTP}`} value={otp} onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 4))} />
            </label>
            <div className="demo-note"><ShieldCheck size={14} /> Demo OTP is <strong>{DEMO_OTP}</strong> — mock adapter. Production: MSG91/Twilio OTP + throttling, resend cooldown, server verification.</div>
            {error && <p className="error">{error}</p>}
            <button className="btn-primary wide" onClick={verify} disabled={busy || otp.length !== 4}>{busy ? <><Loader2 size={16} className="spin" /> Verifying…</> : 'Verify & continue'}</button>
            <div className="row-actions">
              <button className="link" onClick={() => setStep('phone')}>Use a different number</button>
              <button className="link" disabled={cooldown > 0} onClick={requestOtp}>{cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend OTP'}</button>
            </div>
          </>
        )}
        <p className="muted tiny center">Guest browsing is allowed — sign-in is only needed to place an order.</p>
      </section>
    </main>
  )
}
