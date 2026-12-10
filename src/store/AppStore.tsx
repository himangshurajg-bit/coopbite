import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Address, CartLine, NotificationItem, Offer, Order, Restaurant, UserProfile } from '../domain/types'
import { api } from '../services/apiAdapter'

type View = 'home' | 'restaurant' | 'orders' | 'profile' | 'track' | 'auth' | 'support' | 'partner' | 'ops' | 'welcome' | 'policy'

interface AppState {
  view: View
  go: (v: View, arg?: string) => void
  activeRestaurantId: string | null
  trackingOrderId: string | null
  restaurants: Restaurant[]
  offers: Offer[]
  loadingRestaurants: boolean
  error: string | null
  reload: () => void
  query: string
  setQuery: (q: string) => void
  cart: CartLine[]
  addToCart: (r: Restaurant, itemId: string, addons: import('../domain/types').Addon[], note?: string) => void
  updateQty: (key: string, delta: number) => void
  clearCart: () => void
  cartCount: number
  cartRestaurantId: string | null
  orders: Order[]
  reloadOrders: () => void
  profile: UserProfile | null
  saveProfile: (p: UserProfile) => void
  notifications: NotificationItem[]
  push: (n: Omit<NotificationItem, 'id' | 'at' | 'read'>) => void
  markAllRead: () => void
  toast: string | null
  showToast: (msg: string) => void
  favorites: string[]
  toggleFavorite: (id: string) => void
  isFavorite: (id: string) => boolean
}

const Ctx = createContext<AppState | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [view, setView] = useState<View>('home')
  const [activeRestaurantId, setActiveRestaurantId] = useState<string | null>(null)
  const [trackingOrderId, setTrackingOrderId] = useState<string | null>(null)
  const [restaurants, setRestaurants] = useState<Restaurant[]>([])
  const [offers, setOffers] = useState<Offer[]>([])
  const [loadingRestaurants, setLoadingRestaurants] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [cart, setCart] = useState<CartLine[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [notifications, setNotifications] = useState<NotificationItem[]>([
    { id: 'n0', title: 'Welcome to Delivo 91', body: 'Bike-courier co-op delivery. First order: WELCOME50 for 50% off.', type: 'system', at: Date.now(), read: false },
  ])
  const [toast, setToast] = useState<string | null>(null)
  const [favorites, setFavorites] = useState<string[]>([])

  const loadRestaurants = async () => {
    setLoadingRestaurants(true)
    setError(null)
    try {
      const [rs, os] = await Promise.all([api.listRestaurants(), api.listOffers()])
      setRestaurants(rs)
      setOffers(os)
    } catch (e: any) {
      setError(e?.message || 'Failed to load')
    } finally {
      setLoadingRestaurants(false)
    }
  }

  const loadOrders = async () => setOrders(await api.listOrders())
  const loadProfile = async () => setProfile(await api.loadProfile())

  useEffect(() => { loadRestaurants(); loadOrders(); loadProfile() }, [])

  // Restore cart
  useEffect(() => {
    try {
      const raw = localStorage.getItem('coopbite:cart')
      if (raw) setCart(JSON.parse(raw))
    } catch {}
  }, [])
  useEffect(() => { localStorage.setItem('coopbite:cart', JSON.stringify(cart)) }, [cart])
  useEffect(() => { try { const raw = localStorage.getItem('coopbite:favorites'); if (raw) setFavorites(JSON.parse(raw)) } catch {} }, [])
  useEffect(() => { localStorage.setItem('coopbite:favorites', JSON.stringify(favorites)) }, [favorites])
  const toggleFavorite = (id: string) => { setFavorites(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]); showToast(favorites.includes(id) ? 'Removed from favourites' : 'Added to favourites') }

  const push = (n: Omit<NotificationItem, 'id' | 'at' | 'read'>) => {
    setNotifications(prev => [{ ...n, id: `n${Date.now()}`, at: Date.now(), read: false }, ...prev].slice(0, 30))
  }
  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 2400) }

  const go = (v: View, arg?: string) => {
    setView(v)
    if (v === 'restaurant' && arg) setActiveRestaurantId(arg)
    if (v === 'track' && arg) setTrackingOrderId(arg)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const addToCart = (r: Restaurant, itemId: string, addons: import('../domain/types').Addon[], note?: string) => {
    if (cart.length && cart[0].restaurantId !== r.id) {
      if (!confirm(`Your cart has items from another restaurant. Replace cart with ${r.name}?`)) return
      setCart([])
    }
    const item = r.menu.find(m => m.id === itemId)
    if (!item) return
    const key = `${itemId}:${addons.map(a => a.id).sort().join(',')}`
    setCart(prev => {
      const ex = prev.find(l => l.key === key)
      if (ex) return prev.map(l => l.key === key ? { ...l, qty: l.qty + 1, note: note || l.note } : l)
      return [...prev, { key, restaurantId: r.id, itemId, name: item.name, unitPrice: item.price, qty: 1, addons, note, image: item.image }]
    })
    showToast(`Added ${item.name}`)
  }

  const updateQty = (key: string, delta: number) => {
    setCart(prev => prev.map(l => l.key === key ? { ...l, qty: Math.max(0, l.qty + delta) } : l).filter(l => l.qty > 0))
  }

  const cartRestaurantId = cart[0]?.restaurantId ?? null
  const cartCount = cart.reduce((s, l) => s + l.qty, 0)

  const value: AppState = useMemo(() => ({
    view, go, activeRestaurantId, trackingOrderId,
    restaurants, offers, loadingRestaurants, error, reload: loadRestaurants,
    query, setQuery,
    cart, addToCart, updateQty, clearCart: () => setCart([]), cartCount, cartRestaurantId,
    orders, reloadOrders: loadOrders,
    profile, saveProfile: (p) => { setProfile(p); api.saveProfile(p) },
    notifications, push, markAllRead: () => setNotifications(n => n.map(x => ({ ...x, read: true }))),
    toast, showToast, favorites, toggleFavorite, isFavorite: (id: string) => favorites.includes(id),
  }), [view, activeRestaurantId, trackingOrderId, restaurants, offers, loadingRestaurants, error, query, cart, orders, profile, notifications, toast, favorites])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useApp() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useApp outside provider')
  return c
}
