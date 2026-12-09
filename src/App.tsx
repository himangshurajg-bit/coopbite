import { useState } from 'react'
import { AppProvider, useApp } from './store/AppStore'
import TopBar from './components/TopBar'
import CartDrawer from './components/CartDrawer'
import Home from './pages/Home'
import Restaurant from './pages/Restaurant'
import Orders from './pages/Orders'
import Track from './pages/Track'
import Profile from './pages/Profile'
import Auth from './pages/Auth'
import Support from './pages/Support'
import Partner from './pages/Partner'
import Ops from './pages/Ops'
import Policy, { Welcome } from './pages/Policy'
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
      {view === 'auth' && <Auth />}
      {view === 'support' && <Support />}
      {view === 'partner' && <Partner />}
      {view === 'ops' && <Ops />}
      {view === 'welcome' && <Welcome />}
      {view === 'policy' && <Policy />}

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
        <p className="muted tiny">Delivo 91 · CoopBite — Good food. Delivered to you. Local mock demo (apiAdapter). Delivo web: delivo91.in · WhatsApp order handoff after checkout · Mock payments — no real charge. © 2026 DELIVO 91.</p>
      </footer>
    </div>
  )
}

export default function App() {
  return <AppProvider><Shell /></AppProvider>
}
