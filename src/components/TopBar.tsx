import { Bike, Bell, User, ShoppingBasket, Search, MapPin } from 'lucide-react'
import { useApp } from '../store/AppStore'

export default function TopBar() {
  const { view, go, cartCount, query, setQuery, notifications, profile } = useApp()
  const unread = notifications.filter(n => !n.read).length
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <button className="brand" onClick={() => go('home')} aria-label="CoopBite home">
          <span className="brand-mark"><Bike size={22} /></span>
          <span className="brand-name">CoopBite</span>
          <span className="brand-sub">coop cycle delivery</span>
        </button>

        <div className="address-chip">
          <MapPin size={14} />
          <span>{profile?.addresses.find(a => a.isDefault)?.city || 'Guwahati'} · {profile?.addresses.find(a => a.isDefault)?.pincode || '781001'}</span>
        </div>

        <div className="search-wrap">
          <Search size={16} />
          <input
            aria-label="Search restaurants and dishes"
            placeholder="Search thali, biryani, momos…"
            value={query}
            onChange={e => setQuery(e.target.value)}
            onFocus={() => go('home')}
          />
        </div>

        <nav className="nav">
          <button className={view === 'home' ? 'nav-btn active' : 'nav-btn'} onClick={() => go('home')}>Discover</button>
          <button className={view === 'orders' ? 'nav-btn active' : 'nav-btn'} onClick={() => go('orders')}>Orders</button>
          <button className={view === 'profile' ? 'nav-btn active' : 'nav-btn'} onClick={() => go('profile')}>Profile</button>
        </nav>

        <button className="icon-btn" onClick={() => go('orders')} aria-label="Notifications">
          <Bell size={18} />
          {unread > 0 && <span className="badge">{unread}</span>}
        </button>
        <button className="icon-btn" onClick={() => go('orders')} aria-label="Cart">
          <ShoppingBasket size={18} />
          {cartCount > 0 && <span className="badge">{cartCount}</span>}
        </button>
        <button className="icon-btn hide-sm" onClick={() => go('profile')} aria-label="Account">
          <User size={18} />
        </button>
      </div>
    </header>
  )
}
