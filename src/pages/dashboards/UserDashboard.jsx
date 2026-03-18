import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchCases } from '../../features/cases/caseSlice'
import AppShell from '../../components/layout/AppShell'
import StatusTimeline from '../../components/common/StatusTimeline'
import EmergencyBadge from '../../components/common/EmergencyBadge'
import StatusBadge from '../../components/common/StatusBadge'
import Spinner from '../../components/common/Spinner'
import { timeAgo, formatDate } from '../../utils/helpers'

// ── Subcomponents ──────────────────────────────────────────────────────────────

const QuickAction = ({ to, icon, label, desc, color }) => (
  <Link to={to} className={`group relative overflow-hidden rounded-2xl p-5 flex flex-col gap-3 border transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl ${color}`}>
    <div className="text-3xl">{icon}</div>
    <div>
      <p className="font-heading font-bold text-white text-base">{label}</p>
      <p className="text-xs mt-0.5 text-white/60">{desc}</p>
    </div>
    <div className="absolute bottom-3 right-4 text-white/20 text-5xl font-heading font-black select-none group-hover:text-white/10 transition-all">→</div>
  </Link>
)

const MyCaseCard = ({ c }) => (
  <Link to={`/cases/${c._id}`} className="block group">
    <div className="flex gap-4 p-4 rounded-2xl bg-slate-800/50 border border-slate-700/50 hover:border-forest-600/40 hover:bg-slate-800 transition-all">
      {c.image && (
        <img src={c.image} alt={c.title} className="w-16 h-16 rounded-xl object-cover flex-shrink-0 bg-slate-700" />
      )}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2 mb-1">
          <p className="font-heading font-semibold text-white text-sm truncate group-hover:text-forest-400 transition-colors">{c.title}</p>
          <StatusBadge status={c.status} />
        </div>
        <p className="text-xs text-slate-500 mb-2">{c.animalType} · {timeAgo(c.createdAt)}</p>
        <div className="w-full">
          <StatusTimeline currentStatus={c.status} compact />
        </div>
      </div>
    </div>
  </Link>
)

const EmptyMyCases = () => (
  <div className="text-center py-12">
    <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
      <span className="text-3xl">🐾</span>
    </div>
    <p className="font-heading font-semibold text-white mb-1">No cases yet</p>
    <p className="text-slate-500 text-sm mb-6">Spotted an animal in distress? Report it — volunteers will respond fast.</p>
    <Link to="/report" className="btn-primary inline-flex">Report a Case</Link>
  </div>
)

// ── Main Component ─────────────────────────────────────────────────────────────
export default function UserDashboard() {
  const dispatch = useDispatch()
  const { user } = useSelector((s) => s.auth)
  const { list: cases, loading } = useSelector((s) => s.cases)
  const [activeCase, setActiveCase] = useState(null)

  useEffect(() => {
    dispatch(fetchCases({ limit: 20 }))
  }, [])

  const myCases = cases.filter(c => c.reportedBy?._id === user?._id || c.reportedBy === user?._id)
  const openCase = myCases.find(c => !['CLOSED'].includes(c.status))

  useEffect(() => {
    if (openCase) setActiveCase(openCase)
    else if (myCases.length > 0) setActiveCase(myCases[0])
  }, [cases])

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  return (
    <AppShell>
      <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">

        {/* ── Hero greeting ── */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-forest-900/60 via-slate-800/80 to-slate-900 border border-forest-800/30 p-6 sm:p-8">
          <div className="absolute top-0 right-0 w-64 h-64 bg-forest-500/5 rounded-full blur-3xl pointer-events-none" />
          <div className="relative">
            <p className="text-forest-400 text-sm font-medium mb-1">{greeting}, {user?.name?.split(' ')[0]} 👋</p>
            <h1 className="font-heading text-2xl sm:text-3xl font-bold text-white leading-tight">
              Every animal life<br />matters.
            </h1>
            <p className="text-slate-400 text-sm mt-2 max-w-xs">
              You've helped report {myCases.length} case{myCases.length !== 1 ? 's' : ''}. Thank you for making a difference.
            </p>
          </div>
        </div>

        {/* ── Active case tracker (if any open case) ── */}
        {openCase && (
          <div className="card border-forest-700/30 bg-forest-900/10">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-forest-400 rounded-full animate-pulse-dot" />
                <h2 className="font-heading font-semibold text-white">Active Case</h2>
              </div>
              <Link to={`/cases/${openCase._id}`} className="text-xs text-forest-400 hover:text-forest-300 font-medium">
                View details →
              </Link>
            </div>

            <div className="flex items-start gap-4 mb-5">
              {openCase.image && (
                <img src={openCase.image} alt={openCase.title} className="w-14 h-14 rounded-xl object-cover flex-shrink-0 bg-slate-700" />
              )}
              <div className="flex-1">
                <div className="flex flex-wrap gap-2 mb-1">
                  <EmergencyBadge level={openCase.emergencyLevel} />
                  <StatusBadge status={openCase.status} />
                </div>
                <p className="font-heading font-semibold text-white">{openCase.title}</p>
                <p className="text-slate-500 text-xs mt-0.5">{openCase.animalType} · Reported {timeAgo(openCase.createdAt)}</p>
              </div>
            </div>

            <StatusTimeline currentStatus={openCase.status} />

            {/* Status-specific messages */}
            <div className="mt-4 rounded-xl p-3 bg-slate-900/50 text-xs text-slate-400">
              {openCase.status === 'REPORTED'   && '⏳ Searching for nearby volunteers. You\'ll be notified when someone accepts.'}
              {openCase.status === 'ASSIGNED'   && `✅ Volunteer ${openCase.assignedVolunteer?.name || ''} has been assigned and is preparing.`}
              {openCase.status === 'ON_THE_WAY' && `🚗 ${openCase.assignedVolunteer?.name || 'Volunteer'} is on the way to the animal.`}
              {openCase.status === 'RESCUED'    && '🎉 Animal has been rescued! Being taken to a hospital now.'}
            </div>
          </div>
        )}

        {/* ── Quick actions ── */}
        <div>
          <h2 className="font-heading font-semibold text-slate-300 text-sm mb-3 uppercase tracking-widest">Quick Actions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <QuickAction
              to="/report"
              icon="🚨"
              label="Report a Case"
              desc="Upload photo + share location"
              color="bg-gradient-to-br from-crimson-700/60 to-crimson-900/40 border-crimson-700/30 hover:border-crimson-600/50"
            />
            <QuickAction
              to="/donate"
              icon="💚"
              label="Make a Donation"
              desc="Support rescue operations"
              color="bg-gradient-to-br from-forest-800/60 to-forest-900/40 border-forest-700/30 hover:border-forest-600/50"
            />
            <QuickAction
              to="/cases"
              icon="🗺️"
              label="Find Hospitals"
              desc="Top 3 nearest animal hospitals"
              color="bg-gradient-to-br from-blue-800/40 to-slate-800/60 border-blue-700/20 hover:border-blue-600/40"
            />
          </div>
        </div>

        {/* ── My case history ── */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-heading font-semibold text-slate-300 text-sm uppercase tracking-widest">My Cases</h2>
            <span className="text-xs text-slate-500">{myCases.length} total</span>
          </div>

          {loading ? (
            <div className="flex justify-center py-12"><Spinner size="lg" /></div>
          ) : myCases.length === 0 ? (
            <div className="card"><EmptyMyCases /></div>
          ) : (
            <div className="space-y-3">
              {myCases.map(c => <MyCaseCard key={c._id} c={c} />)}
            </div>
          )}
        </div>

        {/* ── Impact stats ── */}
        {myCases.length > 0 && (
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: 'Reported',  value: myCases.length,                                  icon: '📋', color: 'text-slate-300' },
              { label: 'Rescued',   value: myCases.filter(c=>c.status==='RESCUED'||c.status==='CLOSED').length, icon: '✅', color: 'text-forest-400' },
              { label: 'Pending',   value: myCases.filter(c=>!['RESCUED','CLOSED'].includes(c.status)).length,  icon: '⏳', color: 'text-ember-400' },
            ].map(s => (
              <div key={s.label} className="card text-center py-4">
                <p className="text-2xl mb-1">{s.icon}</p>
                <p className={`font-heading text-2xl font-bold ${s.color}`}>{s.value}</p>
                <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
        )}

      </div>
    </AppShell>
  )
}
