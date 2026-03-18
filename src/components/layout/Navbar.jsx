import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { logoutUser } from '../../features/auth/authSlice'
import { fetchNotifications, markAllRead } from '../../features/notifications/notificationSlice'
import { timeAgo } from '../../utils/helpers'
import { toast } from 'react-toastify'

const BellIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6 6 0 00-9.33-4.998M9 17H4l1.405-1.405A2.032 2.032 0 006 14.158V11a6 6 0 0112 0v3.159c0 .538.214 1.055.595 1.436L20 17H9zm0 0a3 3 0 006 0H9z" />
  </svg>
)
const PawIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 15v-4H7l5-8v4h4l-5 8z"/>
  </svg>
)

export default function Navbar() {
  const dispatch   = useDispatch()
  const navigate   = useNavigate()
  const location   = useLocation()
  const { user }   = useSelector((s) => s.auth)
  const { list: notifications, unreadCount } = useSelector((s) => s.notifications)
  const [notifOpen, setNotifOpen] = useState(false)
  const [menuOpen,  setMenuOpen]  = useState(false)

  const handleLogout = async () => {
    await dispatch(logoutUser())
    toast.success('Logged out successfully')
    navigate('/login')
  }

  const toggleNotif = () => {
    if (!notifOpen) dispatch(fetchNotifications())
    setNotifOpen(!notifOpen)
    setMenuOpen(false)
  }

  const handleMarkAllRead = () => dispatch(markAllRead())

  const navLinks = [
    { to: '/dashboard', label: 'Dashboard', roles: ['USER','VOLUNTEER','ADMIN','HOSPITAL'] },
    { to: '/report',    label: 'Report Case', roles: ['USER'] },
    { to: '/donate',    label: 'Donate',     roles: ['USER','VOLUNTEER'] },
    { to: '/admin',     label: 'Admin',      roles: ['ADMIN'] },
  ].filter(l => l.roles.includes(user?.role))

  return (
    <nav className="sticky top-0 z-50 bg-slate-900/95 backdrop-blur border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link to="/dashboard" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 bg-forest-500 rounded-lg flex items-center justify-center text-white group-hover:bg-forest-400 transition-colors">
              <PawIcon />
            </div>
            <span className="font-heading font-bold text-lg text-white hidden sm:block">
              Rescue<span className="text-forest-400">Net</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(l => (
              <Link
                key={l.to}
                to={l.to}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  location.pathname.startsWith(l.to)
                    ? 'bg-forest-500/15 text-forest-400'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800'
                }`}
              >
                {l.label}
              </Link>
            ))}
          </div>

          {/* Right section */}
          <div className="flex items-center gap-2">

            {/* Notification bell */}
            <div className="relative">
              <button
                onClick={toggleNotif}
                className="relative p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-lg transition-colors"
              >
                <BellIcon />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-crimson-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden animate-fade-in z-50">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800">
                    <h3 className="font-heading font-semibold text-sm text-white">Notifications</h3>
                    {unreadCount > 0 && (
                      <button onClick={handleMarkAllRead} className="text-xs text-forest-400 hover:text-forest-300">
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-800">
                    {notifications.length === 0 ? (
                      <p className="text-slate-500 text-sm text-center py-8">No notifications</p>
                    ) : notifications.slice(0, 15).map((n, i) => (
                      <div key={i} className={`px-4 py-3 ${!n.isRead ? 'bg-forest-900/10' : ''}`}>
                        <p className={`text-sm font-medium ${!n.isRead ? 'text-white' : 'text-slate-300'}`}>{n.title}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{n.message}</p>
                        <p className="text-xs text-slate-600 mt-1">{timeAgo(n.createdAt)}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* User menu */}
            <div className="relative">
              <button
                onClick={() => { setMenuOpen(!menuOpen); setNotifOpen(false) }}
                className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl hover:bg-slate-800 transition-colors"
              >
                <div className="w-7 h-7 rounded-lg bg-forest-500/20 border border-forest-500/30 flex items-center justify-center">
                  <span className="text-forest-400 text-xs font-bold font-heading">
                    {user?.name?.[0]?.toUpperCase()}
                  </span>
                </div>
                <div className="hidden sm:block text-left">
                  <p className="text-xs font-semibold text-slate-200 leading-none">{user?.name}</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">{user?.role}</p>
                </div>
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl overflow-hidden animate-fade-in z-50">
                  <Link to="/profile" onClick={() => setMenuOpen(false)}
                    className="block px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-800 hover:text-white transition-colors">
                    My Profile
                  </Link>
                  <button onClick={handleLogout}
                    className="w-full text-left px-4 py-2.5 text-sm text-crimson-400 hover:bg-slate-800 transition-colors">
                    Logout
                  </button>
                </div>
              )}
            </div>

            {/* Mobile hamburger */}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="md:hidden p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile nav */}
        {menuOpen && (
          <div className="md:hidden pb-3 border-t border-slate-800 mt-2 pt-3 flex flex-col gap-1">
            {navLinks.map(l => (
              <Link key={l.to} to={l.to} onClick={() => setMenuOpen(false)}
                className="px-3 py-2 rounded-lg text-sm text-slate-300 hover:text-white hover:bg-slate-800">
                {l.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </nav>
  )
}
