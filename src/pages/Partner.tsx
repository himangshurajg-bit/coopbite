import { useState } from 'react'
import { Store, Bike, ClipboardCheck } from 'lucide-react'
import { useApp } from '../store/AppStore'

const KEY = 'delivo91:applications'
interface Application { id: string; kind: 'Restaurant' | 'Delivery partner'; name: string; phone: string; details: string; status: 'Received — under review' | 'Verification pending'; at: number }
function load(): Application[] { try { return JSON.parse(localStorage.getItem(KEY) || '[]') } catch { return [] } }
function save(a: Application[]) { try { localStorage.setItem(KEY, JSON.stringify(a)) } catch {} }

// Restaurant + delivery-partner onboarding (Spec 01 §4-5, Spec 05 checklists — local demo)
export default function Partner() {
  const { showToast, push } = useApp()
  const [apps, setApps] = useState<Application[]>(load)
  const [kind, setKind] = useState<'Restaurant' | 'Delivery partner'>('Restaurant')
  const [form, setForm] = useState({ name: '', phone: '', details: '' })

  const setPhoneSafe = (v: string) => {
    let out = ''
    for (const ch of v) { if (ch >= '0' && ch <= '9') out += ch }
    setForm(f => ({ ...f, phone: out.slice(0, 10) }))
  }

  const submit = () => {
    if (!form.name.trim() || !form.phone.trim()) { showToast('Add your name and phone'); return }
    const app: Application = { id: `APP-${Math.floor(1000 + Math.random() * 9000)}`, kind, name: form.name, phone: form.phone, details: form.details, status: 'Received — under review', at: Date.now() }
    const next = [app, ...apps]
    setApps(next); save(next)
    push({ title: `${kind} application received`, body: `Application ${app.id} — our ops team will verify documents next.`, type: 'system' })
    showToast(`Application ${app.id} submitted`)
    setForm({ name: '', phone: '', details: '' })
  }

  return (
    <main className="page">
      <h1><ClipboardCheck size={22} /> Join Delivo 91</h1>
      <p className="muted">Restaurants and delivery partners power Delivo 91. Apply below — verification follows the onboarding checklists in the roadmap (documents, food-safety licence, bank details, training).</p>

      <div className="segmented">
        <button className={kind === 'Restaurant' ? 'seg active' : 'seg'} onClick={() => setKind('Restaurant')}><Store size={14} /> Restaurant</button>
        <button className={kind === 'Delivery partner' ? 'seg active' : 'seg'} onClick={() => setKind('Delivery partner')}><Bike size={14} /> Delivery partner</button>
      </div>

      <section className="panel">
        <h2>{kind === 'Restaurant' ? 'Restaurant application' : 'Delivery partner application'}</h2>
        <div className="form-grid">
          <label>{kind === 'Restaurant' ? 'Restaurant / owner name' : 'Full name'}<input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder={kind === 'Restaurant' ? 'e.g. Baanhfol — Assamese Kitchen' : 'e.g. Ranjit Kumar'} /></label>
          <label>Phone (WhatsApp)<input value={form.phone} onChange={e => setPhoneSafe(e.target.value)} placeholder="98765 43210" inputMode="numeric" /></label>
        </div>
        <label className="field grow">{kind === 'Restaurant' ? 'Menu / cuisine + address (paste menu link or describe)' : 'Vehicle + area (e.g. Bicycle, Guwahati 781001)'}
          <textarea rows={3} value={form.details} onChange={e => setForm({ ...form, details: e.target.value })} placeholder={kind === 'Restaurant' ? 'Cuisines, opening hours, address…' : 'Vehicle type, licence number, service area…'} />
        </label>
        <button className="btn-primary" onClick={submit}><ClipboardCheck size={14} /> Submit application</button>
        <p className="muted tiny">Demo applications save locally. Production: document upload, verification queue, RBAC and audit logs (Spec 01/03).</p>
      </section>

      <section className="panel">
        <h2>My applications ({apps.length})</h2>
        {apps.length === 0 ? <div className="empty"><h3>No applications yet</h3><p className="muted">Your submitted applications and verification status will appear here.</p></div> : (
          <ul className="order-list">
            {apps.map(a => (
              <li key={a.id} className="order-card">
                <header><div><strong>{a.id}</strong> · {a.kind}</div><span className="status">{a.status}</span></header>
                <p className="muted small">{a.name} · {a.phone}{a.details ? ` · ${a.details}` : ''} · {new Date(a.at).toLocaleString()}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}
