import { useState } from 'react'
import { LifeBuoy, Plus, CheckCircle2 } from 'lucide-react'
import { useApp } from '../store/AppStore'
import { SUPPORT_CATEGORIES } from '../data/serviceAreas'

const KEY = 'delivo91:tickets'

export interface Ticket { id: string; category: string; orderId: string; subject: string; priority: 'Low' | 'Normal' | 'High'; status: 'Open' | 'In progress' | 'Resolved'; createdAt: number }

function load(): Ticket[] { try { return JSON.parse(localStorage.getItem(KEY) || '[]') } catch { return [] } }
function save(t: Ticket[]) { try { localStorage.setItem(KEY, JSON.stringify(t)) } catch {} }

export default function Support() {
  const { orders, showToast, push } = useApp()
  const [tickets, setTickets] = useState<Ticket[]>(load)
  const [form, setForm] = useState({ category: SUPPORT_CATEGORIES[0], orderId: '', subject: '', priority: 'Normal' as Ticket['priority'] })

  const submit = () => {
    if (!form.subject.trim()) { showToast('Describe the issue briefly'); return }
    const t: Ticket = { id: `TKT-${Math.floor(1000 + Math.random() * 9000)}`, ...form, status: 'Open', createdAt: Date.now() }
    const next = [t, ...tickets]
    setTickets(next); save(next)
    setForm({ ...form, subject: '' })
    push({ title: `Support ticket ${t.id} created`, body: `${t.category} — our team will respond shortly.`, type: 'system' })
    showToast(`Ticket ${t.id} opened`)
  }

  const resolveDemo = (id: string) => {
    const next = tickets.map(t => t.id === id ? { ...t, status: 'Resolved' as const } : t)
    setTickets(next); save(next)
  }

  return (
    <main className="page">
      <h1><LifeBuoy size={22} /> Help & support</h1>
      <p className="muted">Order help, refunds and food-safety escalations. Safety issues are escalated urgently.</p>

      <section className="panel">
        <h2>New ticket</h2>
        <div className="form-grid">
          <label>Category
            <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
              {SUPPORT_CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
          </label>
          <label>Order (optional)
            <select value={form.orderId} onChange={e => setForm({ ...form, orderId: e.target.value })}>
              <option value="">General</option>
              {orders.map(o => <option key={o.id} value={o.id}>{o.id} — {o.restaurantName}</option>)}
            </select>
          </label>
          <label>Priority
            <select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value as Ticket['priority'] })}>
              <option>Low</option><option>Normal</option><option>High</option>
            </select>
          </label>
        </div>
        <label className="field grow">Describe the issue
          <textarea rows={3} placeholder="e.g. Food arrived cold, missing one item…" value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} />
        </label>
        <button className="btn-primary" onClick={submit}><Plus size={14} /> Open ticket</button>
        <p className="muted tiny">Demo tickets save locally. Production: support desk with assignment, timelines and refund workflow (Spec 05/07).</p>
      </section>

      <section className="panel">
        <h2>My tickets ({tickets.length})</h2>
        {tickets.length === 0 ? <div className="empty"><h3>No tickets yet</h3><p className="muted">Tickets you open will appear here with status updates.</p></div> : (
          <ul className="order-list">
            {tickets.map(t => (
              <li key={t.id} className="order-card">
                <header><div><strong>{t.id}</strong> · {t.category}</div><span className="status">{t.status}</span></header>
                <p className="muted small">{t.subject}{t.orderId ? ` · Order ${t.orderId}` : ''} · {t.priority} · {new Date(t.createdAt).toLocaleString()}</p>
                {t.status !== 'Resolved' && <div className="row-actions"><button className="btn-outline" onClick={() => resolveDemo(t.id)}><CheckCircle2 size={14} /> Mark resolved (demo)</button></div>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}
