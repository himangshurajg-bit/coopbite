import { useEffect, useMemo, useState } from 'react'
import { Bike, Star, Tag, ChevronRight, Loader2, SearchX, MapPin, Store, Heart, ChevronLeft } from 'lucide-react'
import { useApp } from '../store/AppStore'
import RestaurantCard from '../components/RestaurantCard'
import { checkServiceability } from '../data/serviceAreas'
import { isAuthed } from './Auth'

const CUISINES = ['All', 'Assamese', 'North Indian', 'Burgers', 'Healthy', 'Pizza', 'Momos', 'Thali']
const CUISINE_EMOJI: Record<string, string> = { All: '🍽️', Assamese: '🌿', 'North Indian': '🌶️', Burgers: '🍔', Healthy: '🥗', Pizza: '🍕', Momos: '🥟', Thali: '🍛' }
type SortKey = 'relevance' | 'rating' | 'time' | 'fee' | 'distance' | 'minOrder'

export default function Home() {
  const { restaurants, offers, loadingRestaurants, error, reload, query, go, favorites } = useApp()
  const [cuisine, setCuisine] = useState('All')
  const [diet, setDiet] = useState<'all' | 'veg' | 'non-veg'>('all')
  const [favOnly, setFavOnly] = useState(false)
  const [fastOnly, setFastOnly] = useState(false)
  const [sort, setSort] = useState<SortKey>('relevance')
  const [banner, setBanner] = useState(0)

  useEffect(() => {
    if (!offers.length) return
    const t = setInterval(() => setBanner(b => (b + 1) % offers.length), 5000)
    return () => clearInterval(t)
  }, [offers.length])

  const filtered = useMemo(() => {
    const list = restaurants.filter(r => {
      if (cuisine !== 'All' && !r.cuisines.join(' ').toLowerCase().includes(cuisine.toLowerCase())) return false
      if (diet === 'veg' && !r.menu.some(m => m.diet === 'veg' || m.diet === 'vegan')) return false
      if (diet === 'non-veg' && !r.menu.some(m => m.diet === 'non-veg')) return false
      if (favOnly && !favorites.includes(r.id)) return false
      if (fastOnly && r.deliveryTimeMins > 30) return false
      if (query) {
        const q = query.toLowerCase()
        const hay = `${r.name} ${r.cuisines.join(' ')} ${r.menu.map(m => m.name).join(' ')}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
    const sorted = [...list]
    switch (sort) {
      case 'rating': sorted.sort((a, b) => b.rating - a.rating); break
      case 'time': sorted.sort((a, b) => a.deliveryTimeMins - b.deliveryTimeMins); break
      case 'fee': sorted.sort((a, b) => a.deliveryFee - b.deliveryFee); break
      case 'distance': sorted.sort((a, b) => a.distanceKm - b.distanceKm); break
      case 'minOrder': sorted.sort((a, b) => a.minOrder - b.minOrder); break
    }
    return sorted
  }, [restaurants, cuisine, diet, query, favOnly, fastOnly, sort, favorites])

  const currentBanner = offers[banner % Math.max(1, offers.length)]

  return (
    <main className="page">
      <section className="hero">
        <div>
          <p className="eyebrow">YOUR LOCAL FOOD DELIVERY</p>
          <h1>Good food.<br/>Delivered to you.</h1>
          <p className="lead">Discover delicious meals from local restaurants and get them delivered to your doorstep — Delivo 91.</p>
          <div className="hero-stats">
            <span><Bike size={14} /> 28-min avg</span>
            <span><Star size={14} fill="currentColor" /> 4.6 avg rating</span>
            <span>₹29 delivery from</span>
          </div>
        </div>
        <div className="hero-art" aria-hidden>🍱🚴</div>
      </section>

      <ServiceabilityBar />

      {currentBanner && (
        <section className="banner" aria-label="Featured offer">
          <button className="banner-nav" aria-label="Previous offer" onClick={() => setBanner((banner - 1 + offers.length) % offers.length)}><ChevronLeft size={18} /></button>
          <div className="banner-body">
            <p className="eyebrow">FEATURED OFFER</p>
            <h2>{currentBanner.title}</h2>
            <p className="muted small">{currentBanner.description} · Code <code>{currentBanner.code}</code> · Expires {currentBanner.expires}</p>
            <div className="banner-dots">{offers.map((o, i) => <span key={o.id} className={i === banner ? 'dot active' : 'dot'} />)}</div>
          </div>
          <span className="banner-emoji" aria-hidden>🎉</span>
          <button className="banner-nav" aria-label="Next offer" onClick={() => setBanner((banner + 1) % offers.length)}><ChevronRight size={18} /></button>
        </section>
      )}

      <section className="offers-row" aria-label="Offers">
        <h2>Offers for you</h2>
        <div className="offers-scroll">
          {offers.map(o => (
            <button key={o.id} className="offer-card" onClick={() => go('home')}>
              <Tag size={16} />
              <strong>{o.title}</strong>
              <span>{o.description}</span>
              <code>{o.code}</code>
              <span className="muted tiny">Expires {o.expires}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="cuisine-tiles" aria-label="Cuisines">
        {CUISINES.map(c => (
          <button key={c} className={cuisine === c ? 'cuisine-tile active' : 'cuisine-tile'} onClick={() => setCuisine(c)}>
            <span className="cuisine-emoji">{CUISINE_EMOJI[c]}</span>
            <span>{c}</span>
          </button>
        ))}
      </section>

      <div className="filters">
        <div className="chips">
          {CUISINES.map(c => (
            <button key={c} className={cuisine === c ? 'chip active' : 'chip'} onClick={() => setCuisine(c)}>{c}</button>
          ))}
          <button className={favOnly ? 'chip active' : 'chip'} onClick={() => setFavOnly(v => !v)}><Heart size={13} /> Favourites</button>
          <button className={fastOnly ? 'chip active' : 'chip'} onClick={() => setFastOnly(v => !v)}>Under 30 min</button>
        </div>
        <div className="filter-controls">
          <label className="sort-label">Sort
            <select value={sort} onChange={e => setSort(e.target.value as SortKey)} aria-label="Sort restaurants">
              <option value="relevance">Relevance</option>
              <option value="rating">Rating</option>
              <option value="time">Delivery time</option>
              <option value="fee">Delivery fee</option>
              <option value="distance">Distance</option>
              <option value="minOrder">Min order</option>
            </select>
          </label>
          <div className="segmented small">
            {(['all','veg','non-veg'] as const).map(d => (
              <button key={d} className={diet === d ? 'seg active' : 'seg'} onClick={() => setDiet(d)}>{d === 'all' ? 'All' : d}</button>
            ))}
          </div>
        </div>
      </div>

      <section>
        <div className="row-head"><h2>{favOnly ? 'Your favourites' : cuisine === 'All' ? 'Popular near you' : `${cuisine} near you`}</h2><span className="muted small">{filtered.length} place{filtered.length === 1 ? '' : 's'}</span></div>
        {loadingRestaurants ? (
          <div className="loading"><Loader2 className="spin" size={22} /><p>Finding restaurants…</p></div>
        ) : error ? (
          <div className="empty"><h3>Couldn’t load restaurants</h3><p className="muted">{error}</p><button className="btn-primary" onClick={reload}>Retry</button></div>
        ) : filtered.length === 0 ? (
          <div className="empty"><SearchX size={28} /><h3>No matches</h3><p className="muted">{favOnly ? 'No favourites match this filter yet — tap the heart on a restaurant to save it.' : 'Try a different search or cuisine.'}</p><button className="btn-outline" onClick={() => { setCuisine('All'); setDiet('all'); setFavOnly(false); setFastOnly(false) }}>Clear filters</button></div>
        ) : (
          <div className="grid">
            {filtered.map(r => <RestaurantCard key={r.id} r={r} />)}
          </div>
        )}
      </section>

      <section className="delivo-cta">
        <div>
          <p className="eyebrow">MADE FOR YOUR CRAVINGS</p>
          <h2>Explore Our Menu — local and loved</h2>
          <p className="muted small">Assamese thali, North Indian, burgers, bowls, pizza and momos — all delivered to your doorstep.</p>
        </div>
        <div className="row-actions">
          <button className="btn-primary" onClick={() => go('partner')}><Store size={14} /> Join as restaurant / rider</button>
          <button className="btn-outline" onClick={() => go('support')}>Help & support</button>
        </div>
      </section>

      <section className="coop-note">
        <h3>How Delivo 91 works</h3>
        <p className="muted small">Original Delivo 91 food-delivery experience. Live payments, OTP and maps are mock adapters — flip <code>MODE='remote'</code> in <code>apiAdapter.ts</code> to point at your backend. See <code>docs/</code> for the DB schema and OpenAPI blueprint.</p>
      </section>
    </main>
  )
}

function ServiceabilityBar() {
  const { profile, go, showToast } = useApp()
  const pin = profile?.addresses.find(a => a.isDefault)?.pincode || profile?.addresses[0]?.pincode || '781001'
  const s = checkServiceability(pin)
  return (
    <div className={s.serviceable ? 'svc-bar ok' : 'svc-bar warn'}>
      <MapPin size={16} />
      <span className="grow">{s.message}</span>
      {!isAuthed() && <button className="link" onClick={() => { showToast('Sign in to place orders — cart is kept'); go('auth') }}>Sign in to order</button>}
      <button className="btn-outline small" onClick={() => go('partner')}><Store size={13} /> Own a restaurant? Join</button>
    </div>
  )
}
