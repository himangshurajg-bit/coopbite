// Clean Architecture — Domain Layer (pure types, no IO)
// Inspired by CoopCycle src/Entity + src/Domain: restaurants, products, orders, couriers, pricing.

export type Diet = 'veg' | 'non-veg' | 'vegan' | 'egg'
export type Fulfilment = 'delivery' | 'pickup'
export type OrderStatus =
  | 'placed'
  | 'confirmed'
  | 'preparing'
  | 'courier_assigned'
  | 'picked_up'
  | 'on_the_way'
  | 'delivered'
  | 'cancelled'

export interface Address {
  id: string
  label: string // Home / Work / Hostel
  line1: string
  line2?: string
  city: string
  pincode: string
  landmark?: string
  isDefault?: boolean
}

export interface Addon {
  id: string
  name: string
  price: number // INR
}

export interface MenuItem {
  id: string
  name: string
  description: string
  price: number
  image: string // emoji + gradient, no external assets
  diet: Diet
  rating: number
  reviewsCount: number
  veg?: boolean
  isPopular?: boolean
  isBestseller?: boolean
  addons: Addon[]
  spiceLevel?: 0 | 1 | 2 | 3
  prepTimeMins: number
}

export interface Restaurant {
  id: string
  name: string
  cuisines: string[]
  rating: number
  reviewsCount: number
  deliveryTimeMins: number // avg
  deliveryFee: number
  distanceKm: number
  minOrder: number
  image: string
  tags: string[]
  isOpen: boolean
  offers: string[]
  menu: MenuItem[]
  reviews: Review[]
}

export interface Review {
  id: string
  author: string
  rating: number // 1-5
  text: string
  dish?: string
  date: string
  helpful: number
}

export interface Offer {
  id: string
  title: string
  description: string
  code: string
  discountPct?: number
  flatOff?: number
  minOrder?: number
  expires: string
  scope: 'all' | 'restaurant' | 'cuisine'
  restaurantId?: string
  cuisine?: string
}

export interface CartLine {
  key: string
  restaurantId: string
  itemId: string
  name: string
  unitPrice: number
  qty: number
  addons: Addon[]
  note?: string
  image: string
}

export interface Courier {
  id: string
  name: string
  rating: number
  vehicle: string
  etaMins: number
  phoneMasked: string
}

export interface Order {
  id: string
  restaurantId: string
  restaurantName: string
  items: CartLine[]
  address: Address
  fulfilment: Fulfilment
  status: OrderStatus
  subtotal: number
  deliveryFee: number
  discount: number
  total: number
  paymentMethod: 'upi' | 'card' | 'cod' | 'wallet'
  placedAt: number
  etaMins: number
  courier?: Courier
  timeline: { status: OrderStatus; at: number; note: string }[]
}

export interface NotificationItem {
  id: string
  title: string
  body: string
  type: 'order' | 'offer' | 'system' | 'courier'
  at: number
  read: boolean
}

export interface UserProfile {
  name: string
  email: string
  phone: string
  addresses: Address[]
}
