import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#0f1923] flex items-center justify-center text-center px-4">
      <div className="animate-slide-up">
        <p className="text-8xl mb-6">🐾</p>
        <h1 className="font-heading text-5xl font-bold text-white mb-3">404</h1>
        <p className="text-slate-400 mb-8">This page wandered off somewhere...</p>
        <Link to="/dashboard" className="btn-primary">← Back to Dashboard</Link>
      </div>
    </div>
  )
}
