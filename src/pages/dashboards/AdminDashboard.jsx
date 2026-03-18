import { useEffect, useState, useCallback, useRef } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchDonations, verifyDonation } from '../../features/donations/donationSlice'
import { adminAPI, hospitalsAPI } from '../../services/api'
import AppShell from '../../components/layout/AppShell'
import StatusBadge from '../../components/common/StatusBadge'
import EmergencyBadge from '../../components/common/EmergencyBadge'
import Spinner from '../../components/common/Spinner'
import { formatDate, timeAgo } from '../../utils/helpers'
import { toast } from 'react-toastify'

// ─────────────────────────────────────────────────────────────────────────────
//  MICRO CHART COMPONENTS (pure CSS / SVG — no external chart library needed)
// ─────────────────────────────────────────────────────────────────────────────

// Simple sparkline SVG
const Sparkline = ({ data = [], color = '#22c55e', height = 40 }) => {
  if (data.length < 2) return null
  const max = Math.max(...data, 1)
  const w = 120, h = height
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * w},${h - (v / max) * (h - 4) - 2}`).join(' ')
  return (
    <svg width={w} height={h} className="overflow-visible">
      <polyline fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" points={pts} />
      <polyline fill={`${color}20`} stroke="none"
        points={`0,${h} ${pts} ${w},${h}`} />
    </svg>
  )
}

// Horizontal bar
const BarRow = ({ label, value, max, color }) => (
  <div className="flex items-center gap-3 text-xs">
    <span className="text-slate-400 w-24 truncate shrink-0">{label}</span>
    <div className="flex-1 bg-slate-700/50 rounded-full h-2">
      <div className={`h-2 rounded-full transition-all duration-700 ${color}`}
        style={{ width: `${max > 0 ? (value / max) * 100 : 0}%` }} />
    </div>
    <span className="text-slate-300 w-6 text-right font-mono">{value}</span>
  </div>
)

// Donut chart (SVG)
const DonutChart = ({ segments }) => {
  const r = 36, cx = 44, cy = 44, circumference = 2 * Math.PI * r
  const total = segments.reduce((s, seg) => s + seg.value, 0) || 1
  let offset = 0
  return (
    <svg width="88" height="88" className="rotate-[-90deg]">
      {segments.map((seg, i) => {
        const dash = (seg.value / total) * circumference
        const el = (
          <circle key={i} cx={cx} cy={cy} r={r} fill="none"
            stroke={seg.color} strokeWidth="10"
            strokeDasharray={`${dash} ${circumference - dash}`}
            strokeDashoffset={-offset}
            className="transition-all duration-700" />
        )
        offset += dash
        return el
      })}
    </svg>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
//  METRIC CARD
// ─────────────────────────────────────────────────────────────────────────────
const MetricCard = ({ label, value, sub, icon, sparkData, color, delta }) => (
  <div className="card flex flex-col gap-3 relative overflow-hidden group hover:border-slate-600/60 transition-all">
    <div className="absolute top-0 right-0 w-24 h-24 opacity-5 group-hover:opacity-10 transition-opacity" style={{ background: `radial-gradient(circle, ${color}, transparent)` }} />
    <div className="flex items-start justify-between">
      <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl" style={{ background: `${color}20` }}>
        {icon}
      </div>
      {delta !== undefined && (
        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${delta >= 0 ? 'bg-forest-900/40 text-forest-400' : 'bg-crimson-900/40 text-crimson-400'}`}>
          {delta >= 0 ? '↑' : '↓'} {Math.abs(delta)}%
        </span>
      )}
    </div>
    <div>
      <p className="font-heading text-3xl font-bold text-white">{value}</p>
      <p className="text-xs text-slate-500 mt-0.5">{label}</p>
      {sub && <p className="text-xs text-slate-600 mt-0.5">{sub}</p>}
    </div>
    {sparkData && (
      <div className="opacity-60">
        <Sparkline data={sparkData} color={color} />
      </div>
    )}
  </div>
)

// ─────────────────────────────────────────────────────────────────────────────
//  ALERT BADGE
// ─────────────────────────────────────────────────────────────────────────────
const AlertItem = ({ type, message, time }) => {
  const styles = {
    critical: 'border-l-crimson-500 bg-crimson-900/10',
    warning:  'border-l-ember-500  bg-ember-900/10',
    info:     'border-l-blue-500   bg-blue-900/10',
  }
  const icons = { critical: '🔴', warning: '🟡', info: '🔵' }
  return (
    <div className={`border-l-2 rounded-r-xl px-4 py-2.5 ${styles[type]}`}>
      <p className="text-sm text-slate-200">{icons[type]} {message}</p>
      <p className="text-xs text-slate-500 mt-0.5">{time}</p>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
//  LIVE CASE ROW
// ─────────────────────────────────────────────────────────────────────────────
const LiveCaseRow = ({ c }) => (
  <tr className="border-b border-slate-800 hover:bg-slate-800/30 transition-colors text-sm">
    <td className="px-4 py-3">
      <div className="flex items-center gap-2">
        {c.image && <img src={c.image} alt="" className="w-8 h-8 rounded-lg object-cover bg-slate-700" />}
        <div>
          <p className="text-white font-medium text-xs leading-snug max-w-[160px] truncate">{c.title}</p>
          <p className="text-slate-500 text-[10px]">{c.animalType}</p>
        </div>
      </div>
    </td>
    <td className="px-4 py-3"><EmergencyBadge level={c.emergencyLevel} /></td>
    <td className="px-4 py-3"><StatusBadge status={c.status} /></td>
    <td className="px-4 py-3 text-slate-400 text-xs">{c.assignedVolunteer?.name || <span className="text-slate-600 italic">Unassigned</span>}</td>
    <td className="px-4 py-3 text-slate-500 text-xs">{timeAgo(c.createdAt)}</td>
    <td className="px-4 py-3 text-xs text-slate-500">{c.address ? c.address.split(',')[0] : '—'}</td>
  </tr>
)

// ─────────────────────────────────────────────────────────────────────────────
//  SIDEBAR NAV
// ─────────────────────────────────────────────────────────────────────────────
const NAV = [
  { id: 'overview',   icon: '▦',  label: 'Overview'   },
  { id: 'live',       icon: '⚡',  label: 'Live Feed'  },
  { id: 'volunteers', icon: '🦺', label: 'Volunteers' },
  { id: 'hospitals',  icon: '🏥', label: 'Hospitals'  },
  { id: 'users',      icon: '👥', label: 'Users'      },
  { id: 'donations',  icon: '💚', label: 'Donations'  },
]

// ─────────────────────────────────────────────────────────────────────────────
//  MAIN COMPONENT
// ─────────────────────────────────────────────────────────────────────────────
export default function AdminDashboard() {
  const dispatch  = useDispatch()
  const { list: donations, loading: donLoading } = useSelector((s) => s.donations)
  const [activeNav, setActiveNav] = useState('overview')
  const [stats,     setStats]     = useState(null)
  const [users,     setUsers]     = useState([])
  const [allCases,  setAllCases]  = useState([])
  const [hospitals, setHospitals] = useState([])
  const [loadingStats, setLoadingStats] = useState(true)
  const [loadingCases, setLoadingCases] = useState(false)
  const [donStatus,    setDonStatus]    = useState('ALL')
  const [rejectId,     setRejectId]     = useState(null)
  const [rejectReason, setRejectReason] = useState('')
  const [alerts,       setAlerts]       = useState([])
  const [lastRefresh,  setLastRefresh]  = useState(new Date())
  const [newHospital,  setNewHospital]  = useState({ name:'', phone:'', address:'', longitude:'', latitude:'', specializations:'' })
  const intervalRef = useRef(null)

  const loadStats = useCallback(async () => {
    try {
      const r = await adminAPI.getStats()
      setStats(r.data.data.stats)
    } catch {}
  }, [])

  const loadCases = useCallback(async () => {
    setLoadingCases(true)
    try {
      const r = await adminAPI.getCases({ limit: 100 })
      const list = r.data.data.cases
      setAllCases(list)

      // Generate system alerts
      const newAlerts = []
      const unclaimedHigh = list.filter(c => c.status === 'REPORTED' && c.emergencyLevel === 'HIGH')
      const stale = list.filter(c => c.status === 'REPORTED' && (Date.now() - new Date(c.createdAt)) > 5 * 60 * 1000)
      if (unclaimedHigh.length > 0) newAlerts.push({ type: 'critical', message: `${unclaimedHigh.length} HIGH priority case(s) unclaimed`, time: 'Just now' })
      if (stale.length > 0) newAlerts.push({ type: 'warning', message: `${stale.length} case(s) awaiting volunteer for >5 mins`, time: 'Just now' })
      const pendingDon = donations.filter(d => d.status === 'PENDING')
      if (pendingDon.length > 0) newAlerts.push({ type: 'info', message: `${pendingDon.length} donation(s) pending verification`, time: 'Just now' })
      setAlerts(newAlerts)
    } catch {}
    setLoadingCases(false)
    setLastRefresh(new Date())
  }, [donations])

  const loadUsers = useCallback(async () => {
    try {
      const r = await adminAPI.getUsers()
      setUsers(r.data.data.users)
    } catch {}
  }, [])

  const loadHospitals = useCallback(async () => {
    try {
      const r = await hospitalsAPI.getAll()
      setHospitals(r.data.data.hospitals)
    } catch {}
  }, [])

  // Initial load
  useEffect(() => {
    Promise.all([loadStats(), loadCases()]).finally(() => setLoadingStats(false))
    dispatch(fetchDonations({}))
  }, [])

  useEffect(() => {
    if (activeNav === 'users')     loadUsers()
    if (activeNav === 'hospitals') loadHospitals()
    if (activeNav === 'donations') {
      const p = {}
      if (donStatus !== 'ALL') p.status = donStatus
      dispatch(fetchDonations(p))
    }
  }, [activeNav, donStatus])

  // Live refresh every 15s when on live/overview
  useEffect(() => {
    if (['overview', 'live'].includes(activeNav)) {
      intervalRef.current = setInterval(() => {
        loadStats()
        loadCases()
      }, 15000)
    }
    return () => clearInterval(intervalRef.current)
  }, [activeNav, loadStats, loadCases])

  const handleToggleUser = async (id) => {
    await adminAPI.toggleUser(id)
    loadUsers()
    toast.success('User status updated')
  }

  const handleVerify = async (id, status) => {
    if (status === 'REJECTED' && !rejectReason) { toast.error('Enter rejection reason'); return }
    const r = await dispatch(verifyDonation({ id, data: { status, rejectionReason: rejectReason } }))
    if (!r.error) { toast.success(`Donation ${status.toLowerCase()}`); setRejectId(null); setRejectReason('') }
  }

  const handleAddHospital = async () => {
    try {
      await hospitalsAPI.create({
        ...newHospital,
        specializations: newHospital.specializations.split(',').map(s => s.trim()).filter(Boolean),
      })
      toast.success('Hospital added!')
      setNewHospital({ name:'', phone:'', address:'', longitude:'', latitude:'', specializations:'' })
      loadHospitals()
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to add hospital')
    }
  }

  // Derived analytics from allCases
  const statusCounts = allCases.reduce((acc, c) => {
    acc[c.status] = (acc[c.status] || 0) + 1; return acc
  }, {})
  const levelCounts = allCases.reduce((acc, c) => {
    acc[c.emergencyLevel] = (acc[c.emergencyLevel] || 0) + 1; return acc
  }, {})
  const volunteers = users.filter(u => u.role === 'VOLUNTEER')
  const activeVolunteers = volunteers.filter(u => !u.isAvailable).length
  const totalDonations = donations.reduce((s, d) => d.status === 'VERIFIED' ? s + d.amount : s, 0)

  // Spark data (mock trend from existing data by slicing by day — uses createdAt)
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i))
    return allCases.filter(c => {
      const cd = new Date(c.createdAt)
      return cd.getDate() === d.getDate() && cd.getMonth() === d.getMonth()
    }).length
  })

  const liveCases = allCases.filter(c => !['CLOSED'].includes(c.status))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))

  return (
    <div className="min-h-screen bg-[#0c1420] flex">

      {/* ── Sidebar ── */}
      <aside className="w-16 lg:w-56 flex-shrink-0 bg-slate-900/80 border-r border-slate-800 flex flex-col py-4 gap-1 sticky top-0 h-screen">
        {/* Logo */}
        <div className="px-3 mb-4 hidden lg:flex items-center gap-2.5">
          <div className="w-8 h-8 bg-forest-500 rounded-lg flex items-center justify-center text-sm">🐾</div>
          <span className="font-heading font-bold text-white text-sm">Admin<span className="text-forest-400">Panel</span></span>
        </div>

        {NAV.map(n => (
          <button key={n.id} onClick={() => setActiveNav(n.id)}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl mx-2 text-sm font-medium transition-all ${
              activeNav === n.id
                ? 'bg-forest-500/15 text-forest-400'
                : 'text-slate-500 hover:text-slate-200 hover:bg-slate-800/60'
            }`}>
            <span className="text-base w-5 text-center flex-shrink-0">{n.icon}</span>
            <span className="hidden lg:block">{n.label}</span>
            {n.id === 'live' && liveCases.length > 0 && (
              <span className="hidden lg:flex ml-auto w-5 h-5 bg-crimson-500 text-white text-[10px] rounded-full items-center justify-center font-bold">
                {liveCases.length > 9 ? '9+' : liveCases.length}
              </span>
            )}
          </button>
        ))}

        {/* Live indicator */}
        <div className="mt-auto mx-2 mb-2 hidden lg:flex items-center gap-2 bg-slate-800/60 rounded-xl px-3 py-2">
          <span className="w-1.5 h-1.5 bg-forest-400 rounded-full animate-pulse-dot" />
          <span className="text-[10px] text-slate-500">
            Refreshed {timeAgo(lastRefresh)}
          </span>
        </div>
      </aside>

      {/* ── Main content ── */}
      <main className="flex-1 min-w-0 overflow-auto">
        <div className="p-5 lg:p-7 space-y-6">

          {/* ── Top bar ── */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-heading text-xl font-bold text-white capitalize">
                {NAV.find(n => n.id === activeNav)?.label}
              </h1>
              <p className="text-slate-500 text-xs mt-0.5">Animal Rescue Network · Admin View</p>
            </div>
            <div className="flex items-center gap-2">
              {alerts.length > 0 && (
                <div className="flex items-center gap-1.5 bg-crimson-900/30 border border-crimson-700/30 text-crimson-400 text-xs px-3 py-1.5 rounded-xl font-medium">
                  🔴 {alerts.length} Alert{alerts.length > 1 ? 's' : ''}
                </div>
              )}
            </div>
          </div>

          {loadingStats ? (
            <div className="flex justify-center py-24"><Spinner size="lg" /></div>
          ) : (
            <>

              {/* ══════════════════════════════════════════════════════════════
                  OVERVIEW
              ══════════════════════════════════════════════════════════════ */}
              {activeNav === 'overview' && stats && (
                <div className="space-y-5 animate-fade-in">

                  {/* KPI row */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <MetricCard label="Total Cases"    value={stats.totalCases}       icon="📋" color="#64748b" sparkData={last7} />
                    <MetricCard label="Active Now"     value={stats.openCases}        icon="🚨" color="#ef4444" delta={2} />
                    <MetricCard label="Closed"         value={stats.closedCases}      icon="✅" color="#22c55e" delta={12} />
                    <MetricCard label="Donations (₹)"  value={`₹${totalDonations.toLocaleString('en-IN')}`} icon="💚" color="#22c55e" />
                  </div>

                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <MetricCard label="Total Users"    value={stats.totalUsers}       icon="👤" color="#3b82f6" />
                    <MetricCard label="Volunteers"     value={stats.totalVolunteers}  icon="🦺" color="#f97316" sub={`${activeVolunteers} on mission`} />
                    <MetricCard label="Hospitals"      value={hospitals.length || '—'} icon="🏥" color="#8b5cf6" />
                    <MetricCard label="Pending Donations" value={donations.filter(d=>d.status==='PENDING').length} icon="⏳" color="#f59e0b" />
                  </div>

                  {/* 2-col charts row */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

                    {/* Case status breakdown */}
                    <div className="card">
                      <h3 className="font-heading font-semibold text-white mb-4">Case Status Breakdown</h3>
                      <div className="flex items-center gap-6">
                        <DonutChart segments={[
                          { value: statusCounts.REPORTED   || 0, color: '#94a3b8' },
                          { value: statusCounts.ASSIGNED   || 0, color: '#3b82f6' },
                          { value: statusCounts.ON_THE_WAY || 0, color: '#f97316' },
                          { value: statusCounts.RESCUED    || 0, color: '#22c55e' },
                          { value: statusCounts.CLOSED     || 0, color: '#374151' },
                        ]} />
                        <div className="flex-1 space-y-2.5 text-xs">
                          {[
                            { label: 'Reported',   key: 'REPORTED',   color: 'bg-slate-400' },
                            { label: 'Assigned',   key: 'ASSIGNED',   color: 'bg-blue-500' },
                            { label: 'On the Way', key: 'ON_THE_WAY', color: 'bg-ember-500' },
                            { label: 'Rescued',    key: 'RESCUED',    color: 'bg-forest-500' },
                            { label: 'Closed',     key: 'CLOSED',     color: 'bg-slate-700' },
                          ].map(s => (
                            <div key={s.key} className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <span className={`w-2.5 h-2.5 rounded-sm ${s.color}`} />
                                <span className="text-slate-400">{s.label}</span>
                              </div>
                              <span className="text-white font-mono font-medium">{statusCounts[s.key] || 0}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Emergency level bars */}
                    <div className="card">
                      <h3 className="font-heading font-semibold text-white mb-4">Emergency Level Distribution</h3>
                      <div className="space-y-3 mt-4">
                        <BarRow label="🔴 HIGH"   value={levelCounts.HIGH   || 0} max={allCases.length} color="bg-crimson-500" />
                        <BarRow label="🟠 MEDIUM" value={levelCounts.MEDIUM || 0} max={allCases.length} color="bg-ember-500" />
                        <BarRow label="🟢 LOW"    value={levelCounts.LOW    || 0} max={allCases.length} color="bg-forest-500" />
                      </div>
                      <div className="mt-5 pt-4 border-t border-slate-700">
                        <h4 className="text-xs text-slate-500 mb-3">Cases this week (daily)</h4>
                        <div className="flex items-end gap-1 h-12">
                          {last7.map((v, i) => (
                            <div key={i} className="flex-1 flex flex-col items-center gap-1">
                              <div className="w-full bg-forest-500/70 rounded-sm transition-all duration-700"
                                style={{ height: `${last7.length && Math.max(...last7) > 0 ? (v / Math.max(...last7)) * 40 : 0}px`, minHeight: v > 0 ? '4px' : '0' }} />
                              <span className="text-[9px] text-slate-600">
                                {['S','M','T','W','T','F','S'][(new Date().getDay() - (6 - i) + 7) % 7]}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Volunteer activity */}
                  <div className="card">
                    <h3 className="font-heading font-semibold text-white mb-4">Volunteer Activity</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
                      <div className="bg-slate-900/50 rounded-xl p-3 text-center">
                        <p className="font-heading text-xl font-bold text-white">{stats.totalVolunteers}</p>
                        <p className="text-xs text-slate-500">Registered</p>
                      </div>
                      <div className="bg-slate-900/50 rounded-xl p-3 text-center">
                        <p className="font-heading text-xl font-bold text-ember-400">{activeVolunteers}</p>
                        <p className="text-xs text-slate-500">On Mission</p>
                      </div>
                      <div className="bg-slate-900/50 rounded-xl p-3 text-center">
                        <p className="font-heading text-xl font-bold text-forest-400">{stats.totalVolunteers - activeVolunteers}</p>
                        <p className="text-xs text-slate-500">Available</p>
                      </div>
                      <div className="bg-slate-900/50 rounded-xl p-3 text-center">
                        <p className="font-heading text-xl font-bold text-blue-400">{stats.closedCases}</p>
                        <p className="text-xs text-slate-500">Total Rescued</p>
                      </div>
                    </div>
                  </div>

                  {/* System alerts */}
                  {alerts.length > 0 && (
                    <div className="card">
                      <h3 className="font-heading font-semibold text-white mb-3 flex items-center gap-2">
                        System Alerts
                        <span className="w-5 h-5 bg-crimson-500 text-white text-[10px] rounded-full flex items-center justify-center font-bold">{alerts.length}</span>
                      </h3>
                      <div className="space-y-2">
                        {alerts.map((a, i) => <AlertItem key={i} {...a} />)}
                      </div>
                    </div>
                  )}

                </div>
              )}

              {/* ══════════════════════════════════════════════════════════════
                  LIVE FEED
              ══════════════════════════════════════════════════════════════ */}
              {activeNav === 'live' && (
                <div className="space-y-4 animate-fade-in">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 bg-forest-400 rounded-full animate-pulse-dot" />
                      <span className="text-sm text-slate-300 font-medium">{liveCases.length} active cases</span>
                    </div>
                    <button onClick={loadCases} className="text-xs text-forest-400 hover:text-forest-300 font-medium">
                      ↻ Refresh
                    </button>
                  </div>

                  <div className="card overflow-hidden p-0">
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b border-slate-800 bg-slate-800/60 text-xs text-slate-400 font-medium">
                            <th className="text-left px-4 py-3">Case</th>
                            <th className="text-left px-4 py-3">Priority</th>
                            <th className="text-left px-4 py-3">Status</th>
                            <th className="text-left px-4 py-3">Volunteer</th>
                            <th className="text-left px-4 py-3">Reported</th>
                            <th className="text-left px-4 py-3">Location</th>
                          </tr>
                        </thead>
                        <tbody>
                          {loadingCases ? (
                            <tr><td colSpan={6} className="py-10 text-center"><Spinner className="mx-auto" /></td></tr>
                          ) : liveCases.length === 0 ? (
                            <tr><td colSpan={6} className="py-10 text-center text-slate-500 text-sm">No active cases</td></tr>
                          ) : liveCases.map(c => <LiveCaseRow key={c._id} c={c} />)}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* ══════════════════════════════════════════════════════════════
                  VOLUNTEERS
              ══════════════════════════════════════════════════════════════ */}
              {activeNav === 'volunteers' && (
                <div className="space-y-4 animate-fade-in">
                  <div className="grid grid-cols-3 gap-4">
                    <div className="card text-center">
                      <p className="font-heading text-2xl font-bold text-white">{volunteers.length}</p>
                      <p className="text-xs text-slate-500 mt-1">Total Volunteers</p>
                    </div>
                    <div className="card text-center">
                      <p className="font-heading text-2xl font-bold text-ember-400">{activeVolunteers}</p>
                      <p className="text-xs text-slate-500 mt-1">On Mission</p>
                    </div>
                    <div className="card text-center">
                      <p className="font-heading text-2xl font-bold text-forest-400">{volunteers.filter(v => v.isAvailable).length}</p>
                      <p className="text-xs text-slate-500 mt-1">Available</p>
                    </div>
                  </div>

                  <div className="card overflow-hidden p-0">
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-slate-800 bg-slate-800/60 text-xs text-slate-400 font-medium">
                            <th className="text-left px-4 py-3">Volunteer</th>
                            <th className="text-left px-4 py-3">Email</th>
                            <th className="text-left px-4 py-3">Status</th>
                            <th className="text-left px-4 py-3">Account</th>
                            <th className="text-left px-4 py-3">Joined</th>
                            <th className="text-left px-4 py-3">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800">
                          {volunteers.length === 0 ? (
                            <tr><td colSpan={6} className="text-center text-slate-500 py-8">No volunteers yet</td></tr>
                          ) : volunteers.map(v => (
                            <tr key={v._id} className="hover:bg-slate-800/30">
                              <td className="px-4 py-3">
                                <div className="flex items-center gap-2">
                                  <div className="w-7 h-7 rounded-lg bg-forest-500/20 flex items-center justify-center text-forest-400 text-xs font-bold">{v.name[0]}</div>
                                  <span className="text-white font-medium text-xs">{v.name}</span>
                                </div>
                              </td>
                              <td className="px-4 py-3 text-slate-400 text-xs">{v.email}</td>
                              <td className="px-4 py-3">
                                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${v.isAvailable ? 'bg-forest-900/40 text-forest-400' : 'bg-ember-900/30 text-ember-400'}`}>
                                  {v.isAvailable ? '● Available' : '● On Mission'}
                                </span>
                              </td>
                              <td className="px-4 py-3">
                                <span className={`text-xs px-2 py-0.5 rounded-full ${v.isActive ? 'bg-forest-900/30 text-forest-400' : 'bg-crimson-900/30 text-crimson-400'}`}>
                                  {v.isActive ? 'Active' : 'Banned'}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-slate-500 text-xs">{formatDate(v.createdAt)}</td>
                              <td className="px-4 py-3">
                                <button onClick={() => handleToggleUser(v._id)}
                                  className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-all ${v.isActive ? 'bg-crimson-900/30 text-crimson-400 hover:bg-crimson-900/50' : 'bg-forest-900/30 text-forest-400 hover:bg-forest-900/50'}`}>
                                  {v.isActive ? 'Ban' : 'Unban'}
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* ══════════════════════════════════════════════════════════════
                  HOSPITALS
              ══════════════════════════════════════════════════════════════ */}
              {activeNav === 'hospitals' && (
                <div className="space-y-5 animate-fade-in">
                  {/* Add hospital form */}
                  <div className="card">
                    <h3 className="font-heading font-semibold text-white mb-4">➕ Add New Hospital</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {[
                        { key: 'name',            placeholder: 'Hospital Name', label: 'Name' },
                        { key: 'phone',           placeholder: '9876543210',   label: 'Phone' },
                        { key: 'address',         placeholder: 'Full address',  label: 'Address' },
                        { key: 'longitude',       placeholder: '78.4867',       label: 'Longitude' },
                        { key: 'latitude',        placeholder: '17.3850',       label: 'Latitude' },
                        { key: 'specializations', placeholder: 'Dogs, Cats, Emergency', label: 'Specializations (comma separated)' },
                      ].map(f => (
                        <div key={f.key}>
                          <label className="label text-xs">{f.label}</label>
                          <input
                            className="input-field text-sm py-2"
                            placeholder={f.placeholder}
                            value={newHospital[f.key]}
                            onChange={e => setNewHospital(v => ({ ...v, [f.key]: e.target.value }))}
                          />
                        </div>
                      ))}
                    </div>
                    <button onClick={handleAddHospital} className="btn-primary mt-4">Add Hospital</button>
                  </div>

                  {/* Hospital list */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {hospitals.length === 0 ? (
                      <p className="text-slate-500 text-sm col-span-3 text-center py-8">No hospitals added yet</p>
                    ) : hospitals.map(h => (
                      <div key={h._id} className="card hover:border-slate-600/60 transition-all">
                        <div className="flex items-start justify-between mb-2">
                          <div className="w-10 h-10 bg-blue-900/30 rounded-xl flex items-center justify-center text-xl">🏥</div>
                          <span className={`text-xs px-2 py-0.5 rounded-full ${h.isActive ? 'bg-forest-900/30 text-forest-400' : 'bg-slate-700 text-slate-500'}`}>
                            {h.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                        <p className="font-heading font-semibold text-white mt-2">{h.name}</p>
                        <p className="text-xs text-slate-500 mt-1">{h.address}</p>
                        <p className="text-xs text-slate-400 mt-1">📞 {h.phone}</p>
                        {h.specializations?.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {h.specializations.map(s => (
                              <span key={s} className="text-[10px] bg-slate-700 text-slate-400 px-1.5 py-0.5 rounded">{s}</span>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ══════════════════════════════════════════════════════════════
                  USERS
              ══════════════════════════════════════════════════════════════ */}
              {activeNav === 'users' && (
                <div className="space-y-4 animate-fade-in">
                  <div className="card overflow-hidden p-0">
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-slate-800 bg-slate-800/60 text-xs text-slate-400 font-medium">
                            <th className="text-left px-5 py-3">Name</th>
                            <th className="text-left px-5 py-3">Email</th>
                            <th className="text-left px-5 py-3">Role</th>
                            <th className="text-left px-5 py-3">Status</th>
                            <th className="text-left px-5 py-3">Joined</th>
                            <th className="text-left px-5 py-3">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800">
                          {users.map(u => (
                            <tr key={u._id} className="hover:bg-slate-800/30">
                              <td className="px-5 py-3">
                                <div className="flex items-center gap-2">
                                  <div className="w-7 h-7 rounded-lg bg-slate-700 flex items-center justify-center text-slate-300 text-xs font-bold">{u.name[0]}</div>
                                  <span className="text-white font-medium text-xs">{u.name}</span>
                                </div>
                              </td>
                              <td className="px-5 py-3 text-slate-400 text-xs">{u.email}</td>
                              <td className="px-5 py-3">
                                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                                  u.role === 'VOLUNTEER' ? 'bg-forest-900/40 text-forest-400' :
                                  u.role === 'ADMIN'     ? 'bg-purple-900/40 text-purple-400' :
                                  'bg-slate-700 text-slate-300'
                                }`}>{u.role}</span>
                              </td>
                              <td className="px-5 py-3">
                                <span className={`text-xs px-2 py-0.5 rounded-full ${u.isActive ? 'bg-forest-900/40 text-forest-400' : 'bg-crimson-900/30 text-crimson-400'}`}>
                                  {u.isActive ? 'Active' : 'Banned'}
                                </span>
                              </td>
                              <td className="px-5 py-3 text-slate-500 text-xs">{formatDate(u.createdAt)}</td>
                              <td className="px-5 py-3">
                                <button onClick={() => handleToggleUser(u._id)}
                                  className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-all ${u.isActive ? 'bg-crimson-900/30 text-crimson-400 hover:bg-crimson-900/50' : 'bg-forest-900/30 text-forest-400 hover:bg-forest-900/50'}`}>
                                  {u.isActive ? 'Ban' : 'Unban'}
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      {users.length === 0 && <p className="text-center text-slate-500 py-8 text-sm">Loading users...</p>}
                    </div>
                  </div>
                </div>
              )}

              {/* ══════════════════════════════════════════════════════════════
                  DONATIONS
              ══════════════════════════════════════════════════════════════ */}
              {activeNav === 'donations' && (
                <div className="space-y-4 animate-fade-in">
                  {/* Summary stats */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[
                      { label: 'Total Received',  value: `₹${totalDonations.toLocaleString('en-IN')}`, color: 'text-forest-400' },
                      { label: 'Pending',   value: donations.filter(d=>d.status==='PENDING').length,   color: 'text-ember-400' },
                      { label: 'Verified',  value: donations.filter(d=>d.status==='VERIFIED').length,  color: 'text-forest-400' },
                      { label: 'Rejected',  value: donations.filter(d=>d.status==='REJECTED').length,  color: 'text-crimson-400' },
                    ].map(s => (
                      <div key={s.label} className="card text-center py-4">
                        <p className={`font-heading text-xl font-bold ${s.color}`}>{s.value}</p>
                        <p className="text-xs text-slate-500 mt-1">{s.label}</p>
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-1 bg-slate-800/60 rounded-xl p-1 w-fit">
                    {['ALL','PENDING','VERIFIED','REJECTED'].map(s => (
                      <button key={s} onClick={() => setDonStatus(s)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${donStatus === s ? 'bg-forest-500 text-white' : 'text-slate-400 hover:text-white'}`}>
                        {s}
                      </button>
                    ))}
                  </div>

                  {donLoading ? <div className="flex justify-center py-12"><Spinner /></div> : (
                    <div className="space-y-3">
                      {donations.map(d => (
                        <div key={d._id} className="card">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="flex items-start gap-4">
                              {d.screenshot && (
                                <img src={d.screenshot} alt="ss" className="w-14 h-14 rounded-xl object-cover flex-shrink-0 bg-slate-700" />
                              )}
                              <div>
                                <p className="font-heading font-semibold text-white">{d.donorName}</p>
                                <p className="text-forest-400 font-mono font-bold text-lg">₹{d.amount.toLocaleString('en-IN')}</p>
                                <p className="text-xs text-slate-500 font-mono">TXN: {d.transactionId}</p>
                                <p className="text-xs text-slate-600 mt-0.5">{formatDate(d.createdAt)}</p>
                                {d.message && <p className="text-xs text-slate-400 mt-1 italic">"{d.message}"</p>}
                              </div>
                            </div>
                            <div className="flex flex-col items-end gap-2">
                              <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${
                                d.status === 'VERIFIED' ? 'bg-forest-900/40 text-forest-400' :
                                d.status === 'REJECTED' ? 'bg-crimson-900/30 text-crimson-400' :
                                'bg-ember-900/30 text-ember-400'
                              }`}>{d.status}</span>

                              {d.status === 'PENDING' && (
                                <div className="flex gap-2">
                                  <button onClick={() => handleVerify(d._id, 'VERIFIED')} className="btn-primary text-xs py-1.5 px-3">✅ Verify</button>
                                  <button onClick={() => setRejectId(d._id)}              className="btn-danger  text-xs py-1.5 px-3">✗ Reject</button>
                                </div>
                              )}
                              {rejectId === d._id && (
                                <div className="flex flex-col gap-2 w-56">
                                  <input value={rejectReason} onChange={e => setRejectReason(e.target.value)}
                                    className="input-field text-xs py-1.5" placeholder="Rejection reason" />
                                  <div className="flex gap-2">
                                    <button onClick={() => handleVerify(d._id, 'REJECTED')} className="btn-danger text-xs py-1 flex-1">Confirm</button>
                                    <button onClick={() => setRejectId(null)} className="btn-secondary text-xs py-1 flex-1">Cancel</button>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                      {donations.length === 0 && <p className="text-center text-slate-500 py-10 text-sm">No donations found</p>}
                    </div>
                  )}
                </div>
              )}

            </>
          )}
        </div>
      </main>
    </div>
  )
}
