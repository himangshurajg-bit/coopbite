import { useState } from 'react'
import { X, MapPin, CreditCard, Wallet, Banknote, Zap, ShieldCheck, Loader2, Lock } from 'lucide-react'
import { isAuthed } from '../pages/Auth'
import type { Address, Restaurant } from '../domain/types'
import { useApp } from '../store/AppStore'
import { api, priceCart } from '../services/apiAdapter'

export default function CheckoutModal({ restaurant, onClose, onPlaced }: { restaurant: Restaurant; onClose: () => void; onPlaced: (o: import('../domain/types').Order) => void }) {
  const { cart, clearCart, profile, reloadOrders, go, showToast } = useApp()
  const authed = isAuthed()
  const [addressId, setAddressId] = useState<string>(profile?.addresses.find(a => a.isDefault)?.id || profile?.addresses[0]?.id || '')
  const [fulfilment, setFulfilment] = useState<'delivery' | 'pickup'>('delivery')
  const [pay, setPay] = useState<'upi' | 'card' | 'cod' | 'wallet'>('upi')
  const [placing, setPlacing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const pricing = priceCart(cart, restaurant)

  const address = profile?.addresses.find(a => a.id === addressId) as Address | undefined

  async function placeOrder() {
    if (!authed) {
      setError('Please sign in to place your order. Your cart will be kept.')
      showToast('Sign in to place orders')
      go('auth')
      return
    }
    if (!address && fulfilment === 'delivery') { setError('Choose a delivery address'); return }
    setPlacing(true); setError(null)
    try {
      const addr: Address = address || { id: 'pickup', label: 'Pickup', line1: restaurant.name, city: 'Guwahati', pincode: '781001' }
      const order = await api.createOrder({ restaurantId: restaurant.id, lines: cart, address: addr, fulfilment, paymentMethod: pay })
      clearCart()
      await reloadOrders()
      onPlaced(order)
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Could not place order')
    } finally { setPlacing(false) }
  }

  const grand = fulfilment === 'pickup' ? pricing.total - pricing.deliveryFee : pricing.total

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()} role="dialog" aria-label="Checkout">
        <header className="drawer-head">
          <h2>Checkout</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close checkout"><X size={18} /></button>
        </header>

        <h3 className="section-label">Fulfilment</h3>
        <div className="segmented">
          <button className={fulfilment === 'delivery' ? 'seg active' : 'seg'} onClick={() => setFulfilment('delivery')}>Delivery</button>
          <button className={fulfilment === 'pickup' ? 'seg active' : 'seg'} onClick={() => setFulfilment('pickup')}>Pickup</button>
        </div>

        {fulfilment === 'delivery' && (
          <div className="checkout-section">
            <h3 className="section-label">Deliver to</h3>
            <div className="addr-list">
              {(profile?.addresses || []).map(a => (
                <button key={a.id} className={a.id === addressId ? 'addr-card selected' : 'addr-card'} onClick={() => setAddressId(a.id)}>
                  <MapPin size={16} />
                  <span className="grow"><strong>{a.label}</strong> - {a.line1}, {a.city} {a.pincode}</span>
                  {a.isDefault && <span className="pill">Default</span>}
                </button>
              ))}
            </div>
          </div>
        )}

        <h3 className="section-label">Payment</h3>
        <div className="pay-grid">
          <button className={pay === 'cod' ? 'pay selected' : 'pay'} onClick={() => setPay('cod')}><Banknote size={16} /> Cash on Delivery</button>
          <button className={pay === 'upi' ? 'pay selected' : 'pay'} onClick={() => setPay('upi')}><Zap size={16} /> UPI on Delivery</button>
          <button className={pay === 'card' ? 'pay selected' : 'pay'} onClick={() => setPay('card')}><CreditCard size={16} /> Pay now (UPI / card)</button>
          <button className={pay === 'wallet' ? 'pay selected' : 'pay'} onClick={() => setPay('wallet')}><Wallet size={16} /> Coop Wallet</button>
        </div>

        <div className="secure"><ShieldCheck size={14} /> Mock payment - no real charge. After placing, WhatsApp opens so you can send the order to the restaurant; a delivery partner is notified straight away (Delivo 91).</div>

        {!authed && (
          <div className="secure"><Lock size={14} /> Sign-in required to place an order.</div>
        )}

        <div className="bill">
          <div><span>Items</span><span>₹{pricing.subtotal.toLocaleString()}</span></div>
          {pricing.discount > 0 && <div className="save"><span>Offer savings</span><span>- ₹{pricing.discount}</span></div>}
          <div><span>Delivery</span><span>₹{fulfilment === 'pickup' ? 0 : pricing.deliveryFee}</span></div>
          <div className="total"><span>Total</span><span>₹{grand.toLocaleString()}</span></div>
        </div>

        {error && <p className="error">{error}</p>}
        <button className="btn-primary wide" onClick={placeOrder} disabled={placing}>
          {placing ? <span>Placing...</span> : <span>Place order - ₹{grand.toLocaleString()}</span>}
        </button>
      </div>
    </div>
  )
}
