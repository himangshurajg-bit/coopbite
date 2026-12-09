import { useEffect, useMemo, useState } from 'react'
import { Bike, MapPin, Phone, CheckCircle2, Loader2, XCircle } from 'lucide-react'
import { useApp } from '../store/AppStore'
import { api } from '../services/apiAdapter'
import { labelFor } from './Orders'
import type { OrderStatus } from '../domain/types'
import { whatsappShareUrl } from '../data/serviceAreas'
import { MessageCircle } from 'lucide-react'

const FLOW: OrderStatus[] = ['placed','confirmed','preparing','courier_assigned','picked_up','on_the_way','delivered']
const AUTO: Record<string, OrderStatus> = {
  placed: 'confirmed',
  confirmed: 'preparing',
  preparing: 'courier_assigned',
  courier_assigned: 'picked_up',
  picked_up: 'on_the_way',
  on_the_way: 'delivered',
}

export default function Track() {
  const { orders, trackingOrderId, go, reloadOrders, push } = useApp()
  const order = orders.find(o => o.id === trackingOrderId)
  const [advancing, setAdvancing] = useState(false)

  // Simulated courier dispatch engine (Vroom-inspired): auto-advances active orders
  useEffect(() => {
    if (!order) return
    if (order.status === 'delivered' || order.status === 'cancelled') return
    const t = setTimeout(async () => {
      setAdvancing(true)
      try {
        const next = AUTO[order.status]
        if (next) {
          await api.advanceOrderStatus(order.id, next)
          await reloadOrders()
          push({ title: `Order ${order.id} — ${labelFor(next)}`, body: nextNote(next), type: next === 'delivered' ? 'order' : 'courier' })
        }
      } finally { setAdvancing(false) }
    }, 4500)
    return () => clearTimeout(t)
  }, [order?.status, order?.id])

  const progress = useMemo(() => {
    if (!order) return 0
    const idx = FLOW.indexOf(order.status)
    if (order.status === 'cancelled') return 0
    return idx < 0 ? 0 : Math.round((idx / (FLOW.length - 1)) * 100)
  }, [order?.status])

  if (!order) return <main className="page"><div className="empty"><h3>No order to track</h3><button className="btn-primary" onClick={() => go('orders')}>View orders</button></div></main>

  return (
    <main className="page">
      <p className="eyebrow">DELIVO 91 · TRACK ORDER</p>
      <h1>Live tracking · {order.id}</h1>
      <p className="muted">{order.restaurantName} · ETA {order.etaMins} min · ₹{order.total.toLocaleString()}</p>

      <section className="tracking-hero">
        <div className="progress-track"><div className="progress-fill" style={{ width: `${progress}%` }} /></div>
        <p className="muted small">{progress}% · {labelFor(order.status)}{advancing && ' · updating…'}</p>
        <div className="status-steps">
          {FLOW.map(s => {
            const done = FLOW.indexOf(order.status) > FLOW.indexOf(s)
            const current = order.status === s
            return <span key={s} className={current ? 'step current' : done ? 'step done' : 'step'}>{labelFor(s)}</span>
          })}
        </div>
      </section>

      <section className="grid-2">
        <div className="panel">
          <h2><MapPin size={16} /> Route (bike dispatch)</h2>
          <p className="muted small">Kitchen → Courier → You · CoopCycle-style Vroom route, simplified to a timeline</p>
          <ol className="timeline">
            {order.timeline.map((t, i) => (
              <li key={i} className="tl-item">
                <CheckCircle2 size={16} className="tl-dot" />
                <div><strong>{labelFor(t.status)}</strong><p className="muted small">{t.note} · {new Date(t.at).toLocaleTimeString()}</p></div>
              </li>
            ))}
          </ol>
        </div>

        <div className="panel">
          <h2><Bike size={16} /> Courier</h2>
          {order.courier ? (
            <>
              <p><strong>{order.courier.name}</strong> · ★ {order.courier.rating}</p>
              <p className="muted small">{order.courier.vehicle}</p>
              <p className="muted small">Phone: {order.courier.phoneMasked}</p>
              <button className="btn-outline" disabled><Phone size={14} /> Call courier</button>
            </>
          ) : <p className="muted">Awaiting assignment…</p>}
          <h3 className="section-label">Your items</h3>
          <ul className="mini-list">
            {order.items.map(l => <li key={l.key}>{l.qty}× {l.name} · ₹{((l.unitPrice + l.addons.reduce((s,a)=>s+a.price,0)) * l.qty).toLocaleString()}</li>)}
          </ul>
          <p className="muted small">Deliver to: {order.address.line1}, {order.address.city} {order.address.pincode}</p>
          <div className="row-actions">
            <a className="btn-outline" target="_blank" rel="noreferrer" href={whatsappShareUrl({ id: order.id, restaurantName: order.restaurantName, items: order.items.map(i => ({ name: i.name, qty: i.qty })), total: order.total, addressLine: `${order.address.line1}, ${order.address.city} ${order.address.pincode}`, paymentLabel: order.paymentMethod.toUpperCase() })}><MessageCircle size={14} /> Send to restaurant on WhatsApp</a>
          </div>
          <p className="muted tiny">Delivo 91: after placing your order, WhatsApp opens so you can send it to the restaurant. A delivery partner is notified straight away.</p>
          {order.status !== 'delivered' && order.status !== 'cancelled' && (
            <button className="btn-ghost danger" onClick={async () => { await api.advanceOrderStatus(order.id, 'cancelled'); await reloadOrders() }}><XCircle size={14} /> Cancel order</button>
          )}
          {order.status === 'delivered' && <p className="delivered-note"><CheckCircle2 size={16} /> Delivered — thank you for supporting the coop!</p>}
        </div>
      </section>
    </main>
  )
}

function nextNote(s: OrderStatus) {
  switch (s) {
    case 'confirmed': return 'Kitchen confirmed your order'
    case 'preparing': return 'Kitchen is preparing'
    case 'courier_assigned': return 'Bike courier assigned'
    case 'picked_up': return 'Courier picked up your food'
    case 'on_the_way': return 'Courier is on the way'
    case 'delivered': return 'Delivered — enjoy your meal!'
    default: return ''
  }
}
