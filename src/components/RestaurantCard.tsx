import { Star, Clock, Bike } from 'lucide-react'
import type { Restaurant } from '../domain/types'
import { useApp } from '../store/AppStore'

export default function RestaurantCard({ r }: { r: Restaurant }) {
  const { go } = useApp()
  return (
    <article className="card" onClick={() => go('restaurant', r.id)} role="button" tabIndex={0} onKeyDown={e => e.key === 'Enter' && go('restaurant', r.id)}>
      <div className="card-hero">
        <span className="card-emoji">{r.image}</span>
        <span className="card-rating"><Star size={12} fill="currentColor" /> {r.rating.toFixed(1)} ({r.reviewsCount.toLocaleString()})</span>
      </div>
      <div className="card-body">
        <h3>{r.name}</h3>
        <p className="muted">{r.cuisines.join(' · ')}</p>
        <p className="offers">{r.offers[0]}</p>
        <div className="meta-row">
          <span><Clock size={12} /> {r.deliveryTimeMins} min</span>
          <span><Bike size={12} /> ₹{r.deliveryFee} · {r.distanceKm} km</span>
          <span>Min ₹{r.minOrder}</span>
        </div>
      </div>
    </article>
  )
}
