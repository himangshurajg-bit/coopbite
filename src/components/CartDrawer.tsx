import { useState } from 'react'
import { X, Plus, Minus, Tag, Bike } from 'lucide-react'
import { useApp } from '../store/AppStore'
import { priceCart } from '../services/apiAdapter'
import CheckoutModal from './CheckoutModal'

export default function CartDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { cart, restaurants, updateQty, go, push, showToast } = useApp()
  const [showCheckout, setShowCheckout] = useState(false)
  if (!open) return null
  const restaurant = restaurants.find(r => r.id === cart[0]?.restaurantId)
  const pricing = restaurant ? priceCart(cart, restaurant) : null

  return (
    <div className="drawer-overlay" onClick={onClose}>
      <aside className="drawer" onClick={e => e.stopPropagation()} aria-label="Cart">
        <header className="drawer-head">
          <h2>Your cart</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close cart"><X size={18} /></button>
        </header>

        {!cart.length ? (
          <div className="empty">
            <div className="empty-emoji">🧺</div>
            <h3>Cart is empty</h3>
            <p className="muted">Add a thali, biryani or momo to get started.</p>
            <button className="btn-primary" onClick={onClose}>Browse restaurants</button>
          </div>
        ) : (
          <>
            <p className="muted small">{restaurant?.name}</p>
            <ul className="cart-list">
              {cart.map(l => (
                <li key={l.key} className="cart-row">
                  <span className="cart-emoji">{l.image}</span>
                  <div className="grow">
                    <p className="cart-name">{l.name}</p>
                    {l.addons.length > 0 && <p className="muted small">+ {l.addons.map(a => a.name).join(', ')}</p>}
                    <p className="muted small">₹{(l.unitPrice * l.qty).toLocaleString()}</p>
                  </div>
                  <div className="qty">
                    <button onClick={() => updateQty(l.key, -1)} aria-label="Decrease"><Minus size={14} /></button>
                    <span>{l.qty}</span>
                    <button onClick={() => updateQty(l.key, 1)} aria-label="Increase"><Plus size={14} /></button>
                  </div>
                </li>
              ))}
            </ul>

            {pricing?.offer && (
              <div className="promo-applied"><Tag size={14} /> {pricing.offer.title} applied — you save ₹{pricing.discount}</div>
            )}

            {pricing && (
              <div className="bill">
                <div><span>Subtotal</span><span>₹{pricing.subtotal.toLocaleString()}</span></div>
                {pricing.discount > 0 && <div className="save"><span>Discount</span><span>− ₹{pricing.discount}</span></div>}
                <div><span>Delivery <Bike size={12} /></span><span>₹{pricing.deliveryFee}</span></div>
                <div className="total"><span>To pay</span><span>₹{pricing.total.toLocaleString()}</span></div>
              </div>
            )}

            <button className="btn-primary wide" onClick={() => setShowCheckout(true)}>Checkout · ₹{pricing?.total.toLocaleString()}</button>
          </>
        )}
      </aside>
      {showCheckout && restaurant && (
        <CheckoutModal restaurant={restaurant} onClose={() => setShowCheckout(false)} onPlaced={(order) => {
          push({ title: `Order ${order.id} placed`, body: `${restaurant.name} · ₹${order.total} · ETA ${order.etaMins} min`, type: 'order' })
          showToast('Order placed!')
          setShowCheckout(false)
          onClose()
          go('track', order.id)
        }} />
      )}
    </div>
  )
}
