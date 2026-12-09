import { useState } from 'react'
import { AppProvider, useApp } from './store/AppStore'
import TopBar from './components/TopBar'
import CartDrawer from './components/CartDrawer'
import Home from './pages/Home'
import Restaurant from './pages/Restaurant'
import Orders from './pages/Orders'
import Track from './pages/Track'
import Profile from './pages/Profile'
import './styles/app.css'

function Shell() {
  const { view, cart, cartCount, toast } = useApp()
  const [cartOpen, setCartOpen] = useState(false)
  return (
    <div>
      <TopBar />
      {view === 'home' && <Home />}
      {view === 'restaurant' && <Restaurant />}
      {view === 'orders' && <Orders />}
      {view === 'track' && <Track />}
      {view === 'profile' && <Profile />}

      {cartCount > 0 && view !== 'restaurant' && (
        <button className="toast" onClick={() => setCartOpen(true)} style={{ background: 'var(--accent)' }}>
          View cart · {cartCount} item{cartCount === 1 ? '' : 's'}
        </button>
      )}
      {cartCount > 0 && (
        <div style={{ position: 'fixed', right: 16, bottom: 16, zIndex: 45 }}>
          <button className="btn-primary" onClick={() => setCartOpen(true)}>Cart · {cartCount}</button>
        </div>
      )}
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
      {toast && <div className="toast" role="status">{toast}</div>}
      <footer id="readme" className="page" style={{ paddingTop: 8 }}>
        <p className="muted tiny">CoopBite · Professional food delivery demo built from CoopCycle concepts (self-hosted coop + bike couriers). Data is seeded locally via apiAdapter (mock). Set MODE='remote' + API_BASE to connect to a real CoopCycle / REST API. Mock payments — no real charge.</p>
      </footer>
    </div>
  )
}

export default function App() {
  return <AppProvider><Shell /></AppProvider>
}
