import { Bell } from 'lucide-react'
import { useApp } from '../store/AppStore'

export default function NotificationsPanel() {
  const { notifications, markAllRead } = useApp()
  return (
    <section className="panel">
      <header className="panel-head"><h2><Bell size={18} /> Notifications</h2><button className="link" onClick={markAllRead}>Mark all read</button></header>
      {notifications.length === 0 ? <p className="muted">No updates yet. Order updates will appear here push-style.</p> : (
        <ul className="notif-list">
          {notifications.map(n => (
            <li key={n.id} className={n.read ? 'notif read' : 'notif'}>
              <div className="notif-dot" />
              <div className="grow"><p className="notif-title">{n.title}</p><p className="muted small">{n.body}</p><p className="muted tiny">{new Date(n.at).toLocaleTimeString()}</p></div>
              {!n.read && <span className="pill">New</span>}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
