// Data Layer — Repository + Adapter (advanced pattern)
// Mirrors CoopCycle: Symfony API Platform backend (src/Api, src/Controller) + dispatch (Vroom).
// Switch MODE to 'remote' and set API_BASE to point at a real CoopCycle / REST backend.
// The UI only talks to these functions — no direct fetch in components.

import { RESTAURANTS, OFFERS, DEFAULT_ADDRESSES } from '../data/seed'
import type { Address, CartLine, Offer, Order, Restaurant } from '../domain/types'

export const MODE = 'mock' as 'mock' | 'remote'
export const API_BASE = '' // e.g. 'http://localhost:8000/api' (CoopCycle) or your gateway

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))
const jitter = (min: number, max: number) => Math.floor(min + Math.random() * (max - min))

// --- Remote stubs (wire to CoopCycle when MODE=remote) ---
async function remoteFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) },
    ...init,
  })
  if (!res.ok) throw new Error(`API ${res.status}: ${await res.text()}`)
  return res.json() as Promise<T>
}

// --- Public API ---
export const api = {
  async listRestaurants(): Promise<Restaurant[]> {
    if (MODE === 'remote') return remoteFetch<Restaurant[]>('/restaurants')
    await sleep(jitter(350, 700))
    // Simulate occasional network error path for error-state demo when ?fail=1
    if (new URLSearchParams(location.search).get('fail') === '1') {
      throw new Error('Simulated network error — try again')
    }
    return RESTAURANTS
  },

  async getRestaurant(id: string): Promise<Restaurant | null> {
    if (MODE === 'remote') return remoteFetch<Restaurant>(`/restaurants/${id}`)
    await sleep(jitter(250, 450))
    return RESTAURANTS.find(r => r.id === id) ?? null
  },

  async listOffers(): Promise<Offer[]> {
    if (MODE === 'remote') return remoteFetch<Offer[]>('/offers')
    await sleep(jitter(200, 400))
    return OFFERS
  },

  async listOrders(): Promise<Order[]> {
    // Mock: orders live in localStorage; remote would GET /orders
    await sleep(150)
    try {
      const raw = localStorage.getItem('coopbite:orders')
      return raw ? (JSON.parse(raw) as Order[]) : []
    } catch { return [] }
  },

  async createOrder(payload: {
    restaurantId: string
    lines: CartLine[]
    address: Address
    fulfilment: 'delivery' | 'pickup'
    paymentMethod: Order['paymentMethod']
  }): Promise<Order> {
    // In remote mode: POST /orders with idempotency key (CoopCycle uses UUID + Messenger)
    if (MODE === 'remote') {
      return remoteFetch<Order>('/orders', { method: 'POST', body: JSON.stringify({ ...payload, idempotencyKey: crypto.randomUUID() }) })
    }
    await sleep(jitter(600, 900))
    const restaurant = RESTAURANTS.find(r => r.id === payload.restaurantId)
    if (!restaurant) throw new Error('Restaurant not found')
    const subtotal = payload.lines.reduce((s, l) => s + (l.unitPrice + l.addons.reduce((a, x) => a + x.price, 0)) * l.qty, 0)
    const offer = findBestOffer(subtotal, restaurant)
    let discount = 0
    if (offer) discount = offer.discountPct ? Math.round(subtotal * offer.discountPct / 100) : (offer.flatOff || 0)
    const deliveryFee = payload.fulfilment === 'pickup' ? 0 : (subtotal >= 299 ? Math.max(0, restaurant.deliveryFee - (discount >= 40 ? 40 : 0)) : restaurant.deliveryFee)
    const total = subtotal - discount + deliveryFee
    const now = Date.now()
    const id = `CB-${Math.floor(100000 + Math.random() * 900000)}`
    const courierPool = [
      { id: 'c1', name: 'Ranjit K.', rating: 4.8, vehicle: 'Bicycle · KA-05-BX-4821', etaMins: 12, phoneMasked: '+91 ••••• 82431' },
      { id: 'c2', name: 'Sangita D.', rating: 4.9, vehicle: 'E-bike · AS-01-E-1192', etaMins: 9, phoneMasked: '+91 ••••• 55712' },
    ]
    const order: Order = {
      id,
      restaurantId: restaurant.id,
      restaurantName: restaurant.name,
      items: payload.lines,
      address: payload.address,
      fulfilment: payload.fulfilment,
      status: 'placed',
      subtotal, deliveryFee, discount, total,
      paymentMethod: payload.paymentMethod,
      placedAt: now,
      etaMins: restaurant.deliveryTimeMins,
      courier: courierPool[Math.floor(Math.random() * courierPool.length)],
      timeline: [{ status: 'placed', at: now, note: 'Order placed — CoopCycle kitchen confirmed receipt' }],
    }
    persistOrder(order)
    return order
  },

  async advanceOrderStatus(id: string, next: Order['status']): Promise<Order> {
    await sleep(300)
    const orders = await api.listOrders()
    const idx = orders.findIndex(o => o.id === id)
    if (idx < 0) throw new Error('Order not found')
    const o = orders[idx]
    o.status = next
    o.timeline.push({ status: next, at: Date.now(), note: statusNote(next) })
    // Live-tracking simulator: auto-advance on a timer when tracking view is open
    const saved = [...orders]
    localStorage.setItem('coopbite:orders', JSON.stringify(saved))
    return o
  },

  async loadProfile(): Promise<{ name: string; email: string; phone: string; addresses: Address[] }> {
    await sleep(150)
    try {
      const raw = localStorage.getItem('coopbite:profile')
      if (raw) return JSON.parse(raw)
    } catch {}
    return { name: 'Himangshu Raj Gogoi', email: 'himangshurajg@gmail.com', phone: '+91 87618 25231', addresses: DEFAULT_ADDRESSES as Address[] }
  },

  async saveProfile(p: { name: string; email: string; phone: string; addresses: Address[] }) {
    localStorage.setItem('coopbite:profile', JSON.stringify(p))
  },
}

function findBestOffer(subtotal: number, restaurant: Restaurant): Offer | null {
  return OFFERS.find(o => {
    if (o.minOrder && subtotal < o.minOrder) return false
    if (o.scope === 'restaurant' && o.restaurantId !== restaurant.id) return false
    if (o.scope === 'cuisine' && !restaurant.cuisines.includes(o.cuisine!)) return false
    return true
  }) || null
}

export function priceCart(lines: CartLine[], restaurant: Restaurant) {
  const subtotal = lines.reduce((s, l) => s + (l.unitPrice + l.addons.reduce((a, x) => a + x.price, 0)) * l.qty, 0)
  const offer = findBestOffer(subtotal, restaurant)
  let discount = 0
  if (offer) discount = offer.discountPct ? Math.round(subtotal * offer.discountPct / 100) : (offer.flatOff || 0)
  const deliveryFee = subtotal >= 299 ? Math.max(0, restaurant.deliveryFee - 40) : restaurant.deliveryFee
  return { subtotal, discount, deliveryFee, total: subtotal - discount + deliveryFee, offer }
}

function statusNote(s: Order['status']): string {
  switch (s) {
    case 'placed': return 'Order placed'
    case 'confirmed': return 'Kitchen confirmed'
    case 'preparing': return 'Preparing with care'
    case 'courier_assigned': return 'Courier assigned (bike dispatch)'
    case 'picked_up': return 'Picked up from kitchen'
    case 'on_the_way': return 'On the way — live tracking'
    case 'delivered': return 'Delivered — enjoy!'
    case 'cancelled': return 'Cancelled'
  }
}

function persistOrder(o: Order) {
  const prev = apiSafeLoad()
  prev.unshift(o)
  localStorage.setItem('coopbite:orders', JSON.stringify(prev.slice(0, 30)))
}
function apiSafeLoad(): Order[] {
  try { return JSON.parse(localStorage.getItem('coopbite:orders') || '[]') } catch { return [] }
}
