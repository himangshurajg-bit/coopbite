import { useMemo, useState } from 'react'
import { Star, Clock, Bike, ArrowLeft, Plus, Minus, Leaf, Flame } from 'lucide-react'
import { useApp } from '../store/AppStore'
import type { Addon, MenuItem } from '../domain/types'

export default function Restaurant() {
  const { restaurants, activeRestaurantId, go, addToCart, cart, updateQty } = useApp()
  const r = restaurants.find(x => x.id === activeRestaurantId)
  const [tab, setTab] = useState<'menu' | 'reviews'>('menu')
  const [vegOnly, setVegOnly] = useState(false)
  const [customizing, setCustomizing] = useState<MenuItem | null>(null)

  const qtyByKey = useMemo(() => {
    const m = new Map<string, number>()
    cart.forEach(l => m.set(l.key, (m.get(l.key) || 0) + l.qty))
    return m
  }, [cart])

  if (!r) return (
    <main className="page"><div className="empty"><h3>Restaurant not found</h3><button className="btn-primary" onClick={() => go('home')}>Back to home</button></div></main>
  )

  const items = vegOnly ? r.menu.filter(m => m.diet === 'veg' || m.diet === 'vegan') : r.menu

  return (
    <main className="page">
      <button className="back" onClick={() => go('home')}><ArrowLeft size={16} /> Back</button>
      <section className="rest-hero">
        <div className="rest-hero-art">{r.image}</div>
        <div>
          <h1>{r.name}</h1>
          <p className="muted">{r.cuisines.join(' · ')} · {r.distanceKm} km · {r.tags.join(' · ')}</p>
          <p className="meta-row">
            <span><Star size={13} fill="currentColor" /> {r.rating} ({r.reviewsCount.toLocaleString()} reviews)</span>
            <span><Clock size={13} /> {r.deliveryTimeMins} min</span>
            <span><Bike size={13} /> ₹{r.deliveryFee}</span>
          </p>
          <p className="offers">{r.offers.join(' · ')}</p>
        </div>
      </section>

      <div className="segmented">
        <button className={tab === 'menu' ? 'seg active' : 'seg'} onClick={() => setTab('menu')}>Menu</button>
        <button className={tab === 'reviews' ? 'seg active' : 'seg'} onClick={() => setTab('reviews')}>Reviews ({r.reviews.length})</button>
        <label className="veg-toggle"><input type="checkbox" checked={vegOnly} onChange={e => setVegOnly(e.target.checked)} /> Veg only</label>
      </div>

      {tab === 'menu' ? (
        <ul className="menu-list">
          {items.map(m => {
            const inCart = cart.find(l => l.itemId === m.id)
            return (
              <li key={m.id} className="menu-row">
                <div className="menu-emoji">{m.image}</div>
                <div className="grow">
                  <h3>{m.name} {m.isBestseller && <span className="pill">Bestseller</span>} {m.isPopular && <span className="pill alt">Popular</span>}</h3>
                  <p className="muted small">{m.description}</p>
                  <p className="meta-inline">
                    <span className={m.diet === 'veg' || m.diet === 'vegan' ? 'veg-dot' : 'nonveg-dot'}>{m.diet}</span>
                    <span>₹{m.price}</span>
                    <span><Star size={11} fill="currentColor" /> {m.rating} ({m.reviewsCount})</span>
                    <span>{m.prepTimeMins} min</span>
                    {m.spiceLevel ? <span><Flame size={11} /> {'🌶'.repeat(m.spiceLevel)}</span> : null}
                  </p>
                </div>
                {inCart ? (
                  <div className="qty">
                    <button onClick={() => updateQty(inCart.key, -1)} aria-label="Decrease"><Minus size={14} /></button>
                    <span>{inCart.qty}</span>
                    <button onClick={() => addToCart(r, m.id, inCart.addons, inCart.note)} aria-label="Increase"><Plus size={14} /></button>
                  </div>
                ) : (
                  <button className="btn-outline" onClick={() => setCustomizing(m)}>Add</button>
                )}
              </li>
            )
          })}
          {items.length === 0 && <li className="empty"><h3>No veg options here</h3><p className="muted">Toggle off Veg only to see everything.</p></li>}
        </ul>
      ) : (
        <div>
          <div className="rating-summary"><Star size={18} fill="currentColor" /> {r.rating} · {r.reviewsCount.toLocaleString()} ratings · “Fresh & fast” is the word</div>
          <ul className="review-list">
            {r.reviews.map(rv => (
              <li key={rv.id} className="review">
                <p className="review-head"><strong>{rv.author}</strong> <span>{'★'.repeat(rv.rating)}{'☆'.repeat(5 - rv.rating)}</span> <span className="muted tiny">{rv.date}</span></p>
                <p>{rv.text}</p>
                {rv.dish && <p className="muted small">Ordered: {rv.dish}</p>}
                <p className="muted tiny">Helpful ({rv.helpful})</p>
              </li>
            ))}
          </ul>
        </div>
      )}

      {customizing && <CustomizeSheet item={customizing} restaurantName={r.name} onClose={() => setCustomizing(null)} onAdd={(addons, note) => { addToCart(r, customizing.id, addons, note); setCustomizing(null) }} />}
    </main>
  )
}

function CustomizeSheet({ item, restaurantName, onClose, onAdd }: { item: MenuItem; restaurantName: string; onClose: () => void; onAdd: (a: Addon[], n?: string) => void }) {
  const [picked, setPicked] = useState<Addon[]>([])
  const [note, setNote] = useState('')
  const toggle = (a: Addon) => setPicked(p => p.find(x => x.id === a.id) ? p.filter(x => x.id !== a.id) : [...p, a])
  const total = item.price + picked.reduce((s, a) => s + a.price, 0)
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()} role="dialog" aria-label="Customize dish">
        <h2>{item.name}</h2>
        <p className="muted small">From {restaurantName} · ₹{item.price}</p>
        {item.addons.length > 0 && (
          <>
            <h3 className="section-label">Add-ons</h3>
            <ul className="addon-list">
              {item.addons.map(a => (
                <li key={a.id}><label className="addon"><input type="checkbox" checked={!!picked.find(x => x.id === a.id)} onChange={() => toggle(a)} /><span className="grow">{a.name}</span><span>+ ₹{a.price}</span></label></li>
              ))}
            </ul>
          </>
        )}
        <h3 className="section-label">Note for kitchen</h3>
        <textarea placeholder="Less spicy, no onion…" value={note} onChange={e => setNote(e.target.value)} rows={2} />
        <div className="modal-actions">
          <button className="btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn-primary" onClick={() => onAdd(picked, note || undefined)}>Add · ₹{total}</button>
        </div>
      </div>
    </div>
  )
}
