import { useEffect, useState, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchCases, acceptCase, rejectCase, updateCaseStatus } from '../../features/cases/caseSlice'
import { authAPI } from '../../services/api'
import AppShell from '../../components/layout/AppShell'
import EmergencyBadge from '../../components/common/EmergencyBadge'
import StatusBadge from '../../components/common/StatusBadge'
import Spinner from '../../components/common/Spinner'
import { timeAgo, EMERGENCY_NEXT_STATUS } from '../../utils/helpers'
import { toast } from 'react-toastify'
import { useGeoLocation } from '../../hooks/useGeoLocation'

// ── Priority sort: HIGH > MEDIUM > LOW, then by date ─────────────────────────
const PRIORITY = { HIGH: 0, MEDIUM: 1, LOW: 2 }
const sortByPriority = (a, b) =>
  (PRIORITY[a.emergencyLevel] - PRIORITY[b.emergencyLevel]) ||
  (new Date(a.createdAt) - new Date(b.createdAt))

// ── Distance calc (Haversine approx) ─────────────────────────────────────────
const getDistanceKm = (lat1, lon1, lat2, lon2) => {
  const R = 6371
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLon = ((lon2 - lon1) * Math.PI) / 180
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLon/2)**2
  return (R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))).toFixed(1)
}

// ── Task Card ─────────────────────────────────────────────────────────────────
const TaskCard = ({ c, myLocation, onAccept, onReject, accepting }) => {
  const [lng, lat] = c.location?.coordinates || [0, 0]
  const dist = myLocation ? getDistanceKm(myLocation.lat, myLocation.lng, lat, lng) : null

  const urgencyBar = {
    HIGH:   'bg-crimson-500',
    MEDIUM: 'bg-ember-500',
    LOW:    'bg-forest-500',
  }[c.emergencyLevel] || 'bg-slate-500'

  return (
    <div className="bg-slate-800/60 border border-slate-700/50 rounded-2xl overflow-hidden hover:border-slate-600/60 transition-all group">
      {/* Urgency bar */}
      <div className={`h-1 w-full ${urgencyBar}`} />

      <div className="p-4">
        <div className="flex items-start gap-3">
          {c.image && (
            <img src={c.image} alt={c.title} className="w-14 h-14 rounded-xl object-cover flex-shrink-0 bg-slate-700" />
          )}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 mb-1">
              <p className="font-heading font-semibold text-white text-sm leading-snug line-clamp-2">{c.title}</p>
              <EmergencyBadge level={c.emergencyLevel} />
            </div>
            <p className="text-xs text-slate-400 mb-0.5">{c.animalType}</p>
            <p className="text-xs text-slate-500 truncate">📍 {c.address || 'Location pinned'}</p>
          </div>
        </div>

        <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-700/50">
          <div className="flex items-center gap-3 text-xs text-slate-500">
            <span>🕐 {timeAgo(c.createdAt)}</span>
            {dist && <span>📍 {dist} km</span>}
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => onReject(c._id)}
              disabled={accepting === c._id}
              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-700 text-slate-300 hover:bg-crimson-900/40 hover:text-crimson-400 transition-all"
            >
              Pass
            </button>
            <button
              onClick={() => onAccept(c._id)}
              disabled={accepting === c._id}
              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-forest-500 text-white hover:bg-forest-400 transition-all flex items-center gap-1.5"
            >
              {accepting === c._id ? <Spinner size="sm" /> : '✓ Claim'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Active Mission Card ───────────────────────────────────────────────────────
const ActiveMissionCard = ({ c, onStatusUpdate, updating }) => {
  const nextStatus = EMERGENCY_NEXT_STATUS[c.status]
  const [lng, lat] = c.location?.coordinates || [0, 0]

  const statusConfig = {
    ASSIGNED:   { label: 'Head to Location', icon: '🚗', color: 'bg-blue-500', next: 'Mark On the Way' },
    ON_THE_WAY: { label: 'En Route',         icon: '🏃', color: 'bg-ember-500', next: 'Mark Rescued' },
    RESCUED:    { label: 'Rescued!',          icon: '🎉', color: 'bg-forest-500', next: 'Close Case' },
  }
  const cfg = statusConfig[c.status] || {}

  return (
    <div className="relative overflow-hidden rounded-2xl border border-forest-700/40 bg-gradient-to-br from-forest-900/30 to-slate-800/80 p-5">
      <div className="absolute top-0 right-0 w-32 h-32 bg-forest-500/5 rounded-full blur-2xl pointer-events-none" />

      <div className="flex items-center gap-2 mb-4">
        <span className="w-2 h-2 bg-forest-400 rounded-full animate-pulse-dot" />
        <span className="text-xs font-medium text-forest-400 uppercase tracking-widest">Active Mission</span>
        <StatusBadge status={c.status} />
      </div>

      <div className="flex items-start gap-3 mb-4">
        {c.image && (
          <img src={c.image} alt={c.title} className="w-16 h-16 rounded-xl object-cover flex-shrink-0" />
        )}
        <div>
          <p className="font-heading font-bold text-white">{c.title}</p>
          <p className="text-slate-400 text-sm mt-0.5">{c.animalType}</p>
          <p className="text-xs text-slate-500 mt-1">📍 {c.address || `${lat.toFixed(4)}, ${lng.toFixed(4)}`}</p>
        </div>
      </div>

      {/* Reporter info */}
      <div className="flex items-center justify-between bg-slate-900/50 rounded-xl p-3 mb-4 text-xs">
        <div>
          <p className="text-slate-500">Reported by</p>
          <p className="text-white font-medium mt-0.5">{c.reportedBy?.name || 'Unknown'}</p>
        </div>
        <div className="text-right">
          <p className="text-slate-500">Phone</p>
          <p className="text-white font-medium mt-0.5">{c.reportedBy?.phone || 'N/A'}</p>
        </div>
        <a
          href={`https://maps.google.com/?q=${lat},${lng}`}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white px-3 py-2 rounded-lg transition-all font-medium"
        >
          🗺️ Navigate
        </a>
      </div>

      {/* Action button */}
      {nextStatus && (
        <button
          onClick={() => onStatusUpdate(c._id, nextStatus)}
          disabled={updating}
          className={`w-full py-3 rounded-xl font-heading font-semibold text-white text-sm transition-all flex items-center justify-center gap-2 ${cfg.color} hover:opacity-90`}
        >
          {updating ? <Spinner size="sm" /> : <><span className="text-lg">{cfg.icon}</span> {cfg.next}</>}
        </button>
      )}

      <Link to={`/cases/${c._id}`} className="block text-center text-xs text-slate-500 hover:text-slate-300 mt-3">
        View full details →
      </Link>
    </div>
  )
}

// ── Stats Row ─────────────────────────────────────────────────────────────────
const StatPill = ({ label, value, color }) => (
  <div className="flex flex-col items-center justify-center bg-slate-800/60 rounded-2xl p-4 border border-slate-700/50">
    <p className={`font-heading text-2xl font-bold ${color}`}>{value}</p>
    <p className="text-xs text-slate-500 mt-1 text-center">{label}</p>
  </div>
)

// ── Main ──────────────────────────────────────────────────────────────────────
export default function VolunteerDashboard() {
  const dispatch   = useDispatch()
  const { user }   = useSelector((s) => s.auth)
  const { list: cases, loading } = useSelector((s) => s.cases)
  const [tab, setTab]         = useState('available') // available | history
  const [accepting, setAccepting] = useState(null)
  const [updating,  setUpdating]  = useState(false)
  const [isAvailable, setIsAvailable] = useState(user?.isAvailable ?? true)
  const { location: myLocation, getLocation } = useGeoLocation()

  useEffect(() => {
    dispatch(fetchCases({ limit: 50 }))
    getLocation()
  }, [])

  // Poll for new available cases every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      dispatch(fetchCases({ limit: 50 }))
    }, 30000)
    return () => clearInterval(interval)
  }, [])

  const availableCases  = cases
    .filter(c => c.status === 'REPORTED')
    .sort(sortByPriority)

  const myCases = cases.filter(c =>
    c.assignedVolunteer?._id === user?._id || c.assignedVolunteer === user?._id
  )

  const activeMission = myCases.find(c => ['ASSIGNED', 'ON_THE_WAY', 'RESCUED'].includes(c.status))

  const completedCases = myCases.filter(c => c.status === 'CLOSED')
  const totalRescued   = myCases.filter(c => ['RESCUED', 'CLOSED'].includes(c.status)).length

  const handleAccept = async (caseId) => {
    if (activeMission) { toast.error('Complete your current mission first.'); return }
    setAccepting(caseId)
    const r = await dispatch(acceptCase(caseId))
    setAccepting(null)
    if (!r.error) { toast.success('✅ Case claimed! Check your Active Mission.'); setTab('available') }
    else toast.error(r.payload)
  }

  const handleReject = async (caseId) => {
    const r = await dispatch(rejectCase(caseId))
    if (!r.error) toast.info('Case passed.')
    else toast.error(r.payload)
  }

  const handleStatusUpdate = async (caseId, nextStatus) => {
    setUpdating(true)
    const r = await dispatch(updateCaseStatus({ id: caseId, status: nextStatus }))
    setUpdating(false)
    if (!r.error) {
      toast.success(`Status → ${nextStatus.replace('_', ' ')}`)
      if (nextStatus === 'CLOSED') {
        // Free up availability
        await authAPI.updateLocation({ longitude: 0, latitude: 0 }).catch(() => {})
        setIsAvailable(true)
      }
    } else toast.error(r.payload)
  }

  return (
    <AppShell>
      <div className="max-w-5xl mx-auto space-y-5 animate-fade-in">

        {/* ── Header ── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-heading text-2xl font-bold text-white">
              Mission Control
            </h1>
            <p className="text-slate-400 text-sm mt-0.5">
              {availableCases.length} case{availableCases.length !== 1 ? 's' : ''} waiting for a volunteer
            </p>
          </div>

          {/* Availability toggle */}
          <div className="flex items-center gap-3 bg-slate-800/60 border border-slate-700/50 rounded-2xl px-4 py-3">
            <div className={`w-2 h-2 rounded-full ${isAvailable ? 'bg-forest-400 animate-pulse-dot' : 'bg-slate-600'}`} />
            <span className="text-sm text-slate-300 font-medium">
              {isAvailable ? 'Available' : 'Off Duty'}
            </span>
            <button
              onClick={() => setIsAvailable(v => !v)}
              className={`relative w-11 h-6 rounded-full transition-colors ${isAvailable ? 'bg-forest-500' : 'bg-slate-600'}`}
            >
              <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${isAvailable ? 'translate-x-5' : 'translate-x-0'}`} />
            </button>
          </div>
        </div>

        {/* ── Performance stats ── */}
        <div className="grid grid-cols-4 gap-3">
          <StatPill label="Total Assigned"   value={myCases.length}      color="text-white" />
          <StatPill label="Rescued"          value={totalRescued}         color="text-forest-400" />
          <StatPill label="Completed"        value={completedCases.length} color="text-blue-400" />
          <StatPill label="Available Cases"  value={availableCases.length} color="text-ember-400" />
        </div>

        {/* ── Active mission (always on top if exists) ── */}
        {activeMission && (
          <ActiveMissionCard
            c={activeMission}
            onStatusUpdate={handleStatusUpdate}
            updating={updating}
          />
        )}

        {/* ── Tab switcher ── */}
        <div className="flex gap-1 bg-slate-800/60 rounded-xl p-1 w-fit">
          {[
            { id: 'available', label: `Available (${availableCases.length})` },
            { id: 'history',   label: `My Cases (${myCases.length})` },
          ].map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                tab === t.id ? 'bg-forest-500 text-white' : 'text-slate-400 hover:text-white'
              }`}>
              {t.label}
            </button>
          ))}
        </div>

        {/* ── Available cases ── */}
        {tab === 'available' && (
          <>
            {loading ? (
              <div className="flex justify-center py-16"><Spinner size="lg" /></div>
            ) : availableCases.length === 0 ? (
              <div className="card text-center py-16">
                <p className="text-4xl mb-3">🎉</p>
                <p className="font-heading font-semibold text-white mb-1">All clear!</p>
                <p className="text-slate-500 text-sm">No pending rescue cases right now. Check back shortly.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {availableCases.map(c => (
                  <TaskCard
                    key={c._id}
                    c={c}
                    myLocation={myLocation}
                    onAccept={handleAccept}
                    onReject={handleReject}
                    accepting={accepting}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {/* ── My case history ── */}
        {tab === 'history' && (
          <div className="space-y-3">
            {myCases.length === 0 ? (
              <div className="card text-center py-12">
                <p className="text-slate-500 text-sm">You haven't taken any cases yet.</p>
              </div>
            ) : myCases.map(c => (
              <Link key={c._id} to={`/cases/${c._id}`} className="block group">
                <div className="flex items-center gap-4 p-4 bg-slate-800/50 border border-slate-700/50 rounded-2xl hover:border-slate-600 transition-all">
                  {c.image && <img src={c.image} alt={c.title} className="w-12 h-12 rounded-xl object-cover flex-shrink-0" />}
                  <div className="flex-1 min-w-0">
                    <p className="font-heading font-semibold text-white text-sm truncate group-hover:text-forest-400 transition-colors">{c.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{c.animalType} · {timeAgo(c.createdAt)}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    <StatusBadge status={c.status} />
                    <EmergencyBadge level={c.emergencyLevel} />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

      </div>
    </AppShell>
  )
}
