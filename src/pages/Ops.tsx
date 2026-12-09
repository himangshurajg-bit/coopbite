import { useMemo } from 'react'
import { Gauge, IndianRupee, ListOrdered, Bike } from 'lucide-react'
import { useApp } from '../store/AppStore'

// Admin / operations preview (Spec 01 §6 + Spec 05 metrics) — read-only demo computed from local orders.
export default function Ops() {
  const { orders, restaurants } = useApp()
  const stats = useMemo(() => {
    const gov = orders.reduce((s, o) => s + o.total, 0)
    const delivered = orders.filter(o => o.status === 'delivered').length
    const cancelled = orders.filter(o => o.status === 'cancelled').length
    const active = orders.filter(o => o.status !== 'delivered' && o.status !== 'cancelled').length
    const byStatus = orders.reduce<Record<string, number>>((m, o) => { m[o.status] = (m[o.status] || 0) + 1; return m }, {})
    const platformRev = Math.round(gov * 0.18) // illustrative 18% commission on demo data
    return { gov, delivered, cancelled, active, byStatus, platformRev }
  }, [orders])

  return (
    <main className="page">
      <h1><Gauge size={22} /> Operations overview</h1>
      <p className="muted">Demo admin view (Spec 01 §6). Computed from your local orders — production connects to the admin API with RBAC, filters and audit logs.</p>

      <div className="stat-grid">
        <div className="stat"><IndianRupee size={16} /><strong>₹{stats.gov.toLocaleString()}</strong><span>Gross order value</span></div>
        <div className="stat"><ListOrdered size={16} /><strong>{orders.length}</strong><span>Total orders</span></div>
        <div className="stat"><Bike size={16} /><strong>{stats.active}</strong><span>Active / in-flight</span></div>
        <div className="stat"><strong>{restaurants.length}</strong><span>Active restaurants (seed)</span></div>
        <div className="stat"><strong>{stats.delivered}</strong><span>Delivered</span></div>
        <div className="stat"><strong>{stats.cancelled}</strong><span>Cancelled</span></div>
        <div className="stat"><strong>₹{stats.platformRev.toLocaleString()}</strong><span>Est. commission (18%)</span></div>
      </div>

      <section className="panel">
        <h2>Orders by status</h2>
        {Object.keys(stats.byStatus).length === 0 ? <p className="muted">No orders yet — place a demo order to see live metrics.</p> : (
          <ul className="mini-list">
            {Object.entries(stats.byStatus).map(([s, n]) => <li key={s} className="metric-row"><span>{s.replace(/_/g, ' ')}</span><strong>{n}</strong></li>)}
          </ul>
        )}
      </section>

      <section className="panel">
        <h2>Live order queue (demo)</h2>
        {orders.length === 0 ? <p className="muted">No orders in the queue.</p> : (
          <ul className="order-list">
            {orders.slice(0, 10).map(o => (
              <li key={o.id} className="order-card">
                <header><div><strong>{o.id}</strong> · {o.restaurantName}</div><span className={`status ${o.status}`}>{o.status.replace(/_/g, ' ')}</span></header>
                <p className="muted small">₹{o.total.toLocaleString()} · {new Date(o.placedAt).toLocaleString()}</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="coop-note">
        <h3>What production adds</h3>
        <p className="muted small">Verification queues, service-zone polygons, fee/commission config, refund approval, settlements/payouts, support assignment, audit logs and exports — all behind role-based admin auth (Spec 01 §6, Spec 03 admin API).</p>
      </section>
    </main>
  )
}
