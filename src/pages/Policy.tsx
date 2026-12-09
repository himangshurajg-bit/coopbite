import { Bike, Store, ShieldCheck, ArrowRight } from 'lucide-react'
import { useApp } from '../store/AppStore'

// Delivo 91 onboarding + privacy/terms summary (Spec 01 onboarding, delivo91.in footer links)
export default function Policy() {
  const { go } = useApp()
  return (
    <main className="page narrow">
      <button className="back" onClick={() => go('home')}>← Back</button>
      <section className="panel">
        <h1>Privacy, Terms & Refunds</h1>
        <p className="muted">Summary for the demo build. Production publishes full legal pages (cf. delivo91.in Privacy Policy / Terms) after professional review — see docs/POLICY.md notes in the repo.</p>
        <h2>What we collect</h2>
        <p className="muted small">Phone number (OTP sign-in), delivery addresses, order history, and — only during active delivery — rider location. We collect only what is needed to deliver and support your order.</p>
        <h2>Payments</h2>
        <p className="muted small">Demo payments are mocked and never charged. Production uses a compliant Indian gateway (Razorpay) with server-side verification — raw card data is never stored. COD / UPI-on-delivery / pay-now follow the gateway&apos;s rules.</p>
        <h2>Cancellations & refunds</h2>
        <ul className="mini-list">
          <li>Before restaurant acceptance: full refund.</li>
          <li>After preparation begins: partial refund per the restaurant&apos;s published policy.</li>
          <li>Restaurant rejection / rider unavailable / paid-but-no-order: full refund, auto-tracked.</li>
          <li>Missing items: choose refund for missing items or support ticket from Help & support.</li>
        </ul>
        <h2>Your controls</h2>
        <p className="muted small">Logout, delete saved addresses, and request account deletion from Profile / Help & support. Location sharing stops when delivery ends.</p>
        <div className="row-actions">
          <button className="btn-primary" onClick={() => go('support')}>Open a support ticket</button>
          <button className="btn-outline" onClick={() => go('profile')}>Manage addresses</button>
        </div>
      </section>

      <section className="coop-note">
        <h3><ShieldCheck size={16} /> Need help?</h3>
        <p className="muted small">Food-safety complaints and safety incidents are escalated urgently. Open a ticket with category “Food quality or safety concern”.</p>
      </section>
    </main>
  )
}

export function Welcome() {
  const { go } = useApp()
  return (
    <main className="page welcome">
      <section className="welcome-hero">
        <p className="eyebrow">YOUR LOCAL FOOD DELIVERY</p>
        <h1>Good food.<br />Delivered to you.</h1>
        <p className="lead">Discover delicious meals from local restaurants and get them delivered to your doorstep — Delivo 91, powered by CoopBite.</p>
        <button className="btn-primary wide" onClick={() => go('home')}>Order Food Now <ArrowRight size={16} /></button>
        <div className="welcome-grid">
          <div className="welcome-card"><Bike size={20} /><strong>Fast bike delivery</strong><span>Guwahati-first, 28-min average</span></div>
          <div className="welcome-card"><Store size={20} /><strong>Local restaurants</strong><span>Assamese thali to momos</span></div>
          <div className="welcome-card"><ShieldCheck size={20} /><strong>Trust</strong><span>Clear prices, fees & refunds</span></div>
        </div>
        <div className="row-actions center">
          <button className="link" onClick={() => go('policy')}>Privacy & Terms</button>
          <button className="link" onClick={() => go('partner')}>Join as restaurant / rider</button>
        </div>
      </section>
    </main>
  )
}
