import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'

export default function Home() {
  const { user } = useSelector((s) => s.auth)

  return (
    <div className="min-h-screen bg-[#0f1923] flex flex-col">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-4 border-b border-slate-800/60">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-forest-500 rounded-lg flex items-center justify-center">
            <span className="text-sm">🐾</span>
          </div>
          <span className="font-heading font-bold text-white">Rescue<span className="text-forest-400">Net</span></span>
        </div>
        <div className="flex gap-3">
          {user ? (
            <Link to="/dashboard" className="btn-primary text-sm">Dashboard →</Link>
          ) : (
            <>
              <Link to="/login"    className="btn-secondary text-sm">Login</Link>
              <Link to="/register" className="btn-primary  text-sm">Get Started</Link>
            </>
          )}
        </div>
      </nav>

      {/* Hero */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 text-center relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-forest-500/5 rounded-full blur-3xl" />
        </div>

        <div className="relative animate-slide-up">
          <div className="inline-flex items-center gap-2 bg-forest-900/40 border border-forest-700/40 rounded-full px-4 py-1.5 text-sm text-forest-300 mb-6">
            <span className="w-2 h-2 bg-forest-400 rounded-full animate-pulse-dot" />
            Real-time rescue coordination
          </div>

          <h1 className="font-heading text-5xl md:text-7xl font-bold text-white leading-tight mb-4">
            Every animal<br />
            <span className="text-forest-400">deserves rescue</span>
          </h1>

          <p className="text-slate-400 text-lg max-w-lg mx-auto mb-10">
            Report injured animals, connect with nearby volunteers, and track rescues in real time.
          </p>

          <div className="flex gap-4 justify-center flex-wrap">
            <Link to="/register" className="btn-primary px-8 py-3 text-base">
              Join the Network →
            </Link>
            <Link to="/donate" className="btn-outline px-8 py-3 text-base">
              💚 Donate
            </Link>
          </div>
        </div>

        {/* Feature cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-20 max-w-3xl w-full relative">
          {[
            { icon: '📍', title: 'Report Cases', desc: 'Quickly report injured animals with photo + GPS location' },
            { icon: '🦺', title: 'Volunteer Network', desc: 'Nearby volunteers get notified and respond within minutes' },
            { icon: '🏥', title: 'Hospital Routing', desc: 'Auto-find nearest animal hospitals for immediate care' },
          ].map(f => (
            <div key={f.title} className="card text-left">
              <div className="text-3xl mb-3">{f.icon}</div>
              <h3 className="font-heading font-semibold text-white mb-1">{f.title}</h3>
              <p className="text-slate-500 text-sm">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>

      <footer className="text-center py-6 text-slate-600 text-xs border-t border-slate-800/40">
        Animal Rescue Network — Built with ❤️ for animals
      </footer>
    </div>
  )
}
