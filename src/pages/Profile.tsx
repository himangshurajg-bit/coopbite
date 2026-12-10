import { useEffect, useState } from 'react'
import { MapPin, Plus, Trash2, Save, Heart } from 'lucide-react'
import { useApp } from '../store/AppStore'
import type { Address } from '../domain/types'
import { setAuthed } from './Auth'

export default function Profile() {
  const { profile, saveProfile, push, showToast, go, restaurants, favorites, toggleFavorite } = useApp()
  const favRestaurants = restaurants.filter(r => favorites.includes(r.id))
  const [form, setForm] = useState({ name: '', email: '', phone: '' })
  const [newAddr, setNewAddr] = useState({ label: 'Home', line1: '', city: 'Guwahati', pincode: '', landmark: '' })
  const [editing, setEditing] = useState(false)

  useEffect(() => {
    if (profile) setForm({ name: profile.name, email: profile.email, phone: profile.phone })
  }, [profile])

  if (!profile) return <main className="page"><div className="loading"><p>Loading profile…</p></div></main>

  const save = () => {
    saveProfile({ ...profile, ...form })
    push({ title: 'Profile updated', body: 'Your details were saved.', type: 'system' })
    showToast('Profile saved')
    setEditing(false)
  }

  const addAddress = () => {
    if (!newAddr.line1.trim() || !newAddr.pincode.trim()) { showToast('Add address line + pincode'); return }
    const addr: Address = { id: `addr${Date.now()}`, ...newAddr, isDefault: profile.addresses.length === 0 }
    saveProfile({ ...profile, addresses: [...profile.addresses, addr] })
    setNewAddr({ label: 'Home', line1: '', city: 'Guwahati', pincode: '', landmark: '' })
    showToast('Address added')
  }

  const setDefault = (id: string) => saveProfile({ ...profile, addresses: profile.addresses.map(a => ({ ...a, isDefault: a.id === id })) })
  const remove = (id: string) => saveProfile({ ...profile, addresses: profile.addresses.filter(a => a.id !== id) })

  return (
    <main className="page">
      <h1>Profile & addresses</h1>
      <section className="panel">
        <header className="panel-head"><h2>Account</h2>{!editing && <button className="link" onClick={() => setEditing(true)}>Edit</button>}</header>
        <div className="form-grid">
          <label>Name<input value={form.name} disabled={!editing} onChange={e => setForm({ ...form, name: e.target.value })} /></label>
          <label>Email<input value={form.email} disabled={!editing} onChange={e => setForm({ ...form, email: e.target.value })} /></label>
          <label>Phone<input value={form.phone} disabled={!editing} onChange={e => setForm({ ...form, phone: e.target.value })} /></label>
        </div>
        {editing && <div className="row-actions"><button className="btn-primary" onClick={save}><Save size={14} /> Save</button><button className="btn-outline" onClick={() => setEditing(false)}>Cancel</button></div>}
      </section>

      <section className="panel">
        <h2><MapPin size={16} /> Saved addresses</h2>
        <ul className="addr-list">
          {profile.addresses.map(a => (
            <li key={a.id} className={a.isDefault ? 'addr-card selected' : 'addr-card'}>
              <div className="grow"><strong>{a.label}</strong> · {a.line1}{a.landmark && `, ${a.landmark}`}, {a.city} {a.pincode}</div>
              {!a.isDefault && <button className="link" onClick={() => setDefault(a.id)}>Set default</button>}
              <button className="icon-btn" onClick={() => remove(a.id)} aria-label={`Remove ${a.label}`}><Trash2 size={14} /></button>
            </li>
          ))}
        </ul>
        <h3 className="section-label">Add address</h3>
        <div className="form-grid">
          <label>Label<input value={newAddr.label} onChange={e => setNewAddr({ ...newAddr, label: e.target.value })} placeholder="Home / Hostel" /></label>
          <label>Address line<input value={newAddr.line1} onChange={e => setNewAddr({ ...newAddr, line1: e.target.value })} placeholder="House / Street" /></label>
          <label>City<input value={newAddr.city} onChange={e => setNewAddr({ ...newAddr, city: e.target.value })} /></label>
          <label>Pincode<input value={newAddr.pincode} onChange={e => setNewAddr({ ...newAddr, pincode: e.target.value })} placeholder="781001" /></label>
          <label>Landmark<input value={newAddr.landmark} onChange={e => setNewAddr({ ...newAddr, landmark: e.target.value })} placeholder="Near…" /></label>
        </div>
        <button className="btn-outline" onClick={addAddress}><Plus size={14} /> Add address</button>
      </section>
      <section className="panel">
        <h2><Heart size={16} /> Favourite restaurants ({favRestaurants.length})</h2>
        {favRestaurants.length === 0 ? (
          <p className="muted small">Tap the heart on any restaurant card to save it here.</p>
        ) : (
          <ul className="fav-list">
            {favRestaurants.map(r => (
              <li key={r.id}>
                <span className="grow"><strong>{r.image} {r.name}</strong> · {r.cuisines.join(', ')} · ★ {r.rating.toFixed(1)}</span>
                <button className="btn-outline small" onClick={() => go('restaurant', r.id)}>View</button>
                <button className="btn-ghost danger" onClick={() => toggleFavorite(r.id)}>Remove</button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="panel">
        <h2>Account & privacy</h2>
        <div className="row-actions">
          <button className="btn-outline" onClick={() => go('policy')}>Privacy, Terms & refunds</button>
          <button className="btn-outline" onClick={() => go('support')}>Help & support</button>
          <button className="btn-ghost danger" onClick={() => { setAuthed(false); showToast('Signed out'); push({ title: 'Signed out', body: 'See you soon — your cart is kept.', type: 'system' }); go('home') }}>Logout</button>
        </div>
        <p className="muted tiny">Request account deletion from Help & support → Account / privacy issue.</p>
      </section>
    </main>
  )
}
