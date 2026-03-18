import { useSelector } from 'react-redux'
import AppShell from '../components/layout/AppShell'
import { formatDate } from '../utils/helpers'

export default function Profile() {
  const { user } = useSelector((s) => s.auth)

  return (
    <AppShell>
      <div className="max-w-xl mx-auto">
        <h1 className="font-heading text-2xl font-bold text-white mb-8">My Profile</h1>

        <div className="card space-y-6">
          {/* Avatar */}
          <div className="flex items-center gap-5">
            <div className="w-20 h-20 rounded-2xl bg-forest-500/20 border-2 border-forest-500/30 flex items-center justify-center">
              <span className="font-heading text-3xl font-bold text-forest-400">
                {user?.name?.[0]?.toUpperCase()}
              </span>
            </div>
            <div>
              <h2 className="font-heading text-xl font-bold text-white">{user?.name}</h2>
              <span className="text-xs bg-forest-900/40 text-forest-400 border border-forest-700/30 px-2.5 py-0.5 rounded-full font-medium">
                {user?.role}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 pt-2 border-t border-slate-700">
            {[
              { label: 'Email',     value: user?.email },
              { label: 'Phone',     value: user?.phone || 'Not provided' },
              { label: 'Role',      value: user?.role },
              { label: 'Status',    value: user?.isActive ? 'Active' : 'Inactive' },
              { label: 'Member since', value: user?.createdAt ? formatDate(user.createdAt) : '—' },
            ].map(f => (
              <div key={f.label} className="flex justify-between items-center py-2 border-b border-slate-800 last:border-0">
                <p className="text-sm text-slate-500">{f.label}</p>
                <p className="text-sm text-white font-medium">{f.value}</p>
              </div>
            ))}
          </div>

          {user?.role === 'VOLUNTEER' && (
            <div className="bg-forest-900/20 border border-forest-700/30 rounded-xl p-4">
              <p className="text-xs font-medium text-forest-300 mb-1">🦺 Volunteer Status</p>
              <p className="text-sm text-slate-300">
                {user?.isAvailable ? '✅ Available for assignments' : '🔴 Currently assigned to a case'}
              </p>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  )
}
