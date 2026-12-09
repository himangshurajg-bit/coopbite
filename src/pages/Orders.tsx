import { useState } from 'react'
import { ShoppingBasket, Bike, Star, Repeat } from 'lucide-react'
import { useApp } from '../store/AppStore'
import NotificationsPanel from '../components/NotificationsPanel'

export default function Orders() {
  const { orders, go, addToCart, restaurants } = useApp()
  const [filter, setFilter] = useState<'all' | 'active' | 'past'>('all')
  const visible = orders.filter(o => filter === 'all' ? true : filter === 'active' ? o.status !== 'delivered' && o.status !== 'cancelled' : o.status === 'delivered' || o.status === 'cancelled')

  return (
    <main className="page">
      <h1>Orders & updates</h1>
      <NotificationsPanel />
      <div className="segmented" aria-label="Order filter">
        {(['all','active','past'] as const).map(f => (
          <button key={f} className={filter === f ? 'seg active' : 'seg'} onClick={() => setFilter(f)}>{f[0].toUpperCase() + f.slice(1)}</button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="empty"><ShoppingBasket size={28} /><h3>No {filter} orders</h3><p className="muted">When you order, live tracking and history will live here.</p><button className="btn-primary" onClick={() => go('home')}>Order food</button></div>
      ) : (
        <ul className="order-list">
          {visible.map(o => (
            <li key={o.id} className="order-card">
              <header>
                <div><strong>{o.id}</strong> · {o.restaurantName}</div>
                <span className={`status ${o.status}`}>{labelFor(o.status)}</span>
              </header>
              <p className="muted small">{o.items.length} item{o.items.length === 1 ? '' : 's'} · ₹{o.total.toLocaleString()} · {o.paymentMethod.toUpperCase()} · {new Date(o.placedAt).toLocaleString()}</p>
              <p className="muted small">{o.items.slice(0,3).map(i => `${i.qty}× ${i.name}`).join(', ')}{o.items.length > 3 ? '…' : ''}</p>
              <div className="row-actions">
                {(o.status !== 'delivered' && o.status !== 'cancelled') && (
                  <button className="btn-primary" onClick={() => go('track', o.id)}><Bike size={14} /> Track live</button>
                )}
                {o.status === 'delivered' && (
                  <>
                    <button className="btn-outline" onClick={() => reorder(o)}><Repeat size={14} /> Reorder</button>
                    <button className="btn-outline"><Star size={14} /> Rate</button>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  )

  function reorder(o: import('../domain/types').Order) {
    const r = restaurants.find(x => x.id === o.restaurantId)
    if (!r) return
    o.items.forEach(l => {
      // Re-add each line once (quantities folded into repeated add for simplicity)
      for (let i = 0; i < l.qty; i++) addToCart(r, l.itemId, l.addons, l.note)
    })
    go('home')
  }
}

export function labelFor(s: string) {
  return s.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
}
