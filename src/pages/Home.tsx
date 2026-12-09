import { useMemo, useState } from 'react'
import { Bike, Star, Tag, ChevronRight, Loader2, SearchX } from 'lucide-react'
import { useApp } from '../store/AppStore'
import RestaurantCard from '../components/RestaurantCard'

const CUISINES = ['All', 'Assamese', 'North Indian', 'Burgers', 'Healthy', 'Pizza', 'Momos', 'Thali']

export default function Home() {
  const { restaurants, offers, loadingRestaurants, error, reload, query, go } = useApp()
  const [cuisine, setCuisine] = useState('All')
  const [diet, setDiet] = useState<'all' | 'veg' | 'non-veg'>('all')

  const filtered = useMemo(() => {
    return restaurants.filter(r => {
      if (cuisine !== 'All' && !r.cuisines.some(c => c.includes(cuisine) || cuisine === c)) {
        // loose match for Assamese/Thali etc.
        if (!r.cuisines.join(' ').toLowerCase().includes(cuisine.toLowerCase())) return false
      }
      if (diet === 'veg' && !r.menu.some(m => m.diet === 'veg' || m.diet === 'vegan')) return false
      if (diet === 'non-veg' && !r.menu.some(m => m.diet === 'non-veg')) return false
      if (query) {
        const q = query.toLowerCase()
        const hay = `${r.name} ${r.cuisines.join(' ')} ${r.menu.map(m => m.name).join(' ')}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [restaurants, cuisine, diet, query])

  return (
    <main className="page">
      <section className="hero">
        <div>
          <h1>Hot food, <span className="accent">bike-delivered</span> from local co-ops</h1>
          <p className="lead">CoopBite follows the CoopCycle model — restaurants + couriers who own the platform. Live dispatch, fair fees, delivered by bike.</p>
          <div className="hero-stats">
            <span><Bike size={14} /> 28-min avg</span>
            <span><Star size={14} fill="currentColor" /> 4.6 avg rating</span>
            <span>₹29 delivery from</span>
          </div>
        </div>
        <div className="hero-art" aria-hidden>🍱🚴</div>
      </section>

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

      <div className="filters">
        <div className="chips">
          {CUISINES.map(c => (
            <button key={c} className={cuisine === c ? 'chip active' : 'chip'} onClick={() => setCuisine(c)}>{c}</button>
          ))}
        </div>
        <div className="segmented small">
          {(['all','veg','non-veg'] as const).map(d => (
            <button key={d} className={diet === d ? 'seg active' : 'seg'} onClick={() => setDiet(d)}>{d === 'all' ? 'All' : d}</button>
          ))}
        </div>
      </div>

      <section>
        <div className="row-head"><h2>{cuisine === 'All' ? 'Popular near you' : `${cuisine} near you`}</h2><span className="muted small">{filtered.length} place{filtered.length === 1 ? '' : 's'}</span></div>
        {loadingRestaurants ? (
          <div className="loading"><Loader2 className="spin" size={22} /><p>Finding restaurants…</p></div>
        ) : error ? (
          <div className="empty"><h3>Couldn’t load restaurants</h3><p className="muted">{error}</p><button className="btn-primary" onClick={reload}>Retry</button></div>
        ) : filtered.length === 0 ? (
          <div className="empty"><SearchX size={28} /><h3>No matches</h3><p className="muted">Try a different search or cuisine.</p><button className="btn-outline" onClick={() => { setCuisine('All'); setDiet('all') }}>Clear filters</button></div>
        ) : (
          <div className="grid">
            {filtered.map(r => <RestaurantCard key={r.id} r={r} />)}
          </div>
        )}
      </section>

      <section className="coop-note">
        <h3>Built on CoopCycle ideas</h3>
        <p className="muted small">Source inspected: <code>coopcycle-web-master.zip</code> (Symfony + React, API Platform, Vroom dispatch). This app recreates the customer experience with clean architecture + mock adapter — flip <code>MODE='remote'</code> in <code>apiAdapter.ts</code> to point at your CoopCycle backend. Courier dispatch, pricing and kitchen flow mirror CoopCycle’s domains.</p>
        <button className="link" onClick={() => document.getElementById('readme')?.scrollIntoView({ behavior: 'smooth' })}>How it works <ChevronRight size={14} /></button>
      </section>
    </main>
  )
}
