// Delivo 91 — Service areas & Delivo helpers (Spec 01/03 + delivo91.in reference)
// Brand: DELIVO 91 · "Good food. Delivered to you." (https://delivo91.in/)
// Primary colour #ed682b, hero #fff0e6, page #fffdf9.

export interface ServiceArea {
  pincode: string
  city: string
  state: string
  label: string
  deliveryFeeBase: number
  etaMins: number
  active: boolean
}

export const SERVICE_AREAS: ServiceArea[] = [
  { pincode: '781001', city: 'Guwahati', state: 'Assam', label: 'Guwahati — Central (781001)', deliveryFeeBase: 29, etaMins: 28, active: true },
  { pincode: '781009', city: 'Guwahati', state: 'Assam', label: 'Guwahati — Beltola (781009)', deliveryFeeBase: 29, etaMins: 30, active: true },
  { pincode: '781005', city: 'Guwahati', state: 'Assam', label: 'Guwahati — Zoo Road (781005)', deliveryFeeBase: 35, etaMins: 32, active: true },
  { pincode: '781016', city: 'Guwahati', state: 'Assam', label: 'Guwahati — GS Road (781016)', deliveryFeeBase: 35, etaMins: 30, active: true },
  { pincode: '781032', city: 'Guwahati', state: 'Assam', label: 'Guwahati — Kahilipara (781032)', deliveryFeeBase: 39, etaMins: 35, active: true },
  { pincode: '786001', city: 'Tezpur', state: 'Assam', label: 'Tezpur — Coming soon (786001)', deliveryFeeBase: 49, etaMins: 45, active: false },
]

export function checkServiceability(pincode: string): { serviceable: boolean; area?: ServiceArea; message: string } {
  const pin = (pincode || '').trim()
  const area = SERVICE_AREAS.find(a => a.pincode === pin)
  if (area && area.active) return { serviceable: true, area, message: `Delivering to ${area.label}` }
  if (area) return { serviceable: false, area, message: `${area.label} is coming soon — we currently deliver in Guwahati.` }
  return { serviceable: false, message: `Sorry, we don't deliver to ${pin || 'that pincode'} yet. We currently deliver in Guwahati (781001, 781009, 781005, 781016, 781032).` }
}

// Delivo91 checkout payment labels (from delivo91.in checkout)
export const DELIVO_PAYMENTS = [
  { id: 'cod', label: 'Cash on Delivery' },
  { id: 'upi_on_delivery', label: 'UPI on Delivery' },
  { id: 'online', label: 'Pay now (UPI / card)' },
] as const

// Link to Delivo91 web checkout for parity (used as web fallback)
export const DELIVO_WEB_URL = 'https://delivo91.in/'

export const SUPPORT_CATEGORIES = [
  'Payment issue',
  'Missing / wrong item',
  'Food quality or safety concern',
  'Late delivery',
  'Restaurant cancellation',
  'Rider / delivery issue',
  'Refund status',
  'Account / privacy issue',
  'Other',
]

export const DEMO_OTP = '1234' // mock OTP for demo builds only — replace with real OTP provider in production

export function buildWhatsAppOrderMessage(order: {
  id: string
  restaurantName: string
  items: { name: string; qty: number }[]
  total: number
  addressLine: string
  paymentLabel: string
}): string {
  const lines = order.items.map(i => `• ${i.qty}× ${i.name}`).join('\n')
  return [
    `DELIVO 91 — New Order ${order.id}`,
    `Restaurant: ${order.restaurantName}`,
    lines,
    `Total: Rs.${order.total}`,
    `Payment: ${order.paymentLabel}`,
    `Deliver to: ${order.addressLine}`,
    `— Sent via Delivo 91 app (demo WhatsApp handoff). Delivery partner notified.`,
  ].join('\n')
}

export function whatsappShareUrl(order: {
  id: string
  restaurantName: string
  items: { name: string; qty: number }[]
  total: number
  addressLine: string
  paymentLabel: string
}): string {
  const text = encodeURIComponent(buildWhatsAppOrderMessage(order))
  return `https://wa.me/?text=${text}`
}
