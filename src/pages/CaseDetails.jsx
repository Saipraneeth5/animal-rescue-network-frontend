import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchCaseById, acceptCase, rejectCase, updateCaseStatus } from '../features/cases/caseSlice'
import { hospitalsAPI } from '../services/api'
import AppShell from '../components/layout/AppShell'
import StatusTimeline from '../components/common/StatusTimeline'
import EmergencyBadge from '../components/common/EmergencyBadge'
import StatusBadge from '../components/common/StatusBadge'
import RescueMap from '../components/common/RescueMap'
import Spinner from '../components/common/Spinner'
import { formatDate, EMERGENCY_NEXT_STATUS } from '../utils/helpers'
import { toast } from 'react-toastify'

export default function CaseDetails() {
  const { id }   = useParams()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { user } = useSelector((s) => s.auth)
  const { current: caseData, loading } = useSelector((s) => s.cases)
  const [hospitals, setHospitals]    = useState([])
  const [selectedH, setSelectedH]    = useState(null)
  const [loadingH,  setLoadingH]     = useState(false)
  const [actionLoading, setActionLoading] = useState(false)

  useEffect(() => { dispatch(fetchCaseById(id)) }, [id])

  // Fetch nearest hospitals when a volunteer views an assigned case
  useEffect(() => {
    if (caseData && user?.role === 'VOLUNTEER' && caseData.status === 'ASSIGNED' && caseData.assignedVolunteer?._id === user._id) {
      const [lng, lat] = caseData.location.coordinates
      setLoadingH(true)
      hospitalsAPI.getNearest(lat, lng)
        .then(r => setHospitals(r.data.data.hospitals))
        .catch(() => {})
        .finally(() => setLoadingH(false))
    }
  }, [caseData, user])

  const handleAccept = async () => {
    setActionLoading(true)
    const result = await dispatch(acceptCase(id))
    setActionLoading(false)
    if (!result.error) toast.success('✅ Case accepted! Get ready to help.')
    else toast.error(result.payload)
  }

  const handleReject = async () => {
    setActionLoading(true)
    const result = await dispatch(rejectCase(id))
    setActionLoading(false)
    if (!result.error) { toast.info('Case rejected'); navigate('/dashboard') }
    else toast.error(result.payload)
  }

  const handleStatusUpdate = async (nextStatus) => {
    setActionLoading(true)
    const result = await dispatch(updateCaseStatus({ id, status: nextStatus }))
    setActionLoading(false)
    if (!result.error) toast.success(`Status updated to ${nextStatus}`)
    else toast.error(result.payload)
  }

  if (loading && !caseData) return (
    <AppShell><div className="flex justify-center py-20"><Spinner size="lg" /></div></AppShell>
  )

  if (!caseData) return (
    <AppShell><div className="text-center py-20 text-slate-400">Case not found.</div></AppShell>
  )

  const [lng, lat] = caseData.location.coordinates
  const caseLocation = { lat, lng }
  const isAssignedVolunteer = user?.role === 'VOLUNTEER' && caseData.assignedVolunteer?._id === user._id
  const nextStatus = EMERGENCY_NEXT_STATUS[caseData.status]

  return (
    <AppShell>
      <div className="max-w-4xl mx-auto space-y-6">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <EmergencyBadge level={caseData.emergencyLevel} />
              <StatusBadge status={caseData.status} />
              {caseData.autoAssigned && (
                <span className="text-xs bg-slate-700 text-slate-400 px-2 py-0.5 rounded-full">Auto-assigned</span>
              )}
            </div>
            <h1 className="font-heading text-2xl font-bold text-white">{caseData.title}</h1>
            <p className="text-slate-400 text-sm mt-1">{formatDate(caseData.createdAt)}</p>
          </div>
        </div>

        {/* Status timeline */}
        <div className="card">
          <h2 className="font-heading font-semibold text-white mb-6">Progress</h2>
          <StatusTimeline currentStatus={caseData.status} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Left: image + info */}
          <div className="space-y-4">
            {/* Image */}
            {caseData.image && (
              <div className="rounded-2xl overflow-hidden">
                <img src={caseData.image} alt={caseData.title} className="w-full object-cover max-h-72" />
              </div>
            )}

            {/* Details */}
            <div className="card space-y-3">
              <h2 className="font-heading font-semibold text-white">Details</h2>
              <p className="text-slate-300 text-sm leading-relaxed">{caseData.description}</p>
              <div className="grid grid-cols-2 gap-3 pt-2">
                <InfoRow label="Animal" value={caseData.animalType} />
                <InfoRow label="Emergency" value={caseData.emergencyLevel} />
                <InfoRow label="Address" value={caseData.address || 'Not specified'} />
                <InfoRow label="Reported by" value={caseData.reportedBy?.name} />
                {caseData.assignedVolunteer && (
                  <InfoRow label="Volunteer" value={caseData.assignedVolunteer.name} />
                )}
                {caseData.assignedHospital && (
                  <InfoRow label="Hospital" value={caseData.assignedHospital.name} />
                )}
              </div>
            </div>
          </div>

          {/* Right: map + actions */}
          <div className="space-y-4">
            {/* Map */}
            <div className="card p-0 overflow-hidden">
              <RescueMap
                caseLocation={caseLocation}
                hospitals={hospitals}
                selectedHospital={selectedH}
                height="280px"
              />
            </div>

            {/* Volunteer actions */}
            {user?.role === 'VOLUNTEER' && caseData.status === 'REPORTED' && (
              <div className="card space-y-3">
                <h2 className="font-heading font-semibold text-white">🦺 Volunteer Actions</h2>
                <p className="text-slate-400 text-sm">This case needs your help. Accept to be assigned.</p>
                <div className="flex gap-3">
                  <button onClick={handleAccept} disabled={actionLoading} className="btn-primary flex-1">
                    {actionLoading ? <Spinner size="sm" /> : '✅ Accept Case'}
                  </button>
                  <button onClick={handleReject} disabled={actionLoading} className="btn-danger">
                    {actionLoading ? <Spinner size="sm" /> : '✗ Reject'}
                  </button>
                </div>
              </div>
            )}

            {/* Hospital selection for assigned volunteer */}
            {isAssignedVolunteer && caseData.status === 'ASSIGNED' && (
              <div className="card space-y-3">
                <h2 className="font-heading font-semibold text-white">🏥 Select Nearest Hospital</h2>
                {loadingH ? (
                  <div className="flex justify-center py-4"><Spinner /></div>
                ) : hospitals.length === 0 ? (
                  <p className="text-slate-500 text-sm">No hospitals found nearby</p>
                ) : (
                  <div className="space-y-2">
                    {hospitals.map((h, i) => (
                      <button key={i} onClick={() => setSelectedH(h)}
                        className={`w-full text-left p-3 rounded-xl border transition-all ${
                          selectedH?._id === h._id
                            ? 'border-forest-500 bg-forest-900/20 text-forest-300'
                            : 'border-slate-700 text-slate-300 hover:border-slate-600'
                        }`}>
                        <p className="font-medium text-sm">{h.name}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{h.address}</p>
                        <div className="flex gap-1 mt-1 flex-wrap">
                          {h.specializations?.map(s => (
                            <span key={s} className="text-[10px] bg-slate-700 text-slate-400 px-1.5 py-0.5 rounded">{s}</span>
                          ))}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Status update buttons for assigned volunteer */}
            {isAssignedVolunteer && nextStatus && (
              <div className="card">
                <h2 className="font-heading font-semibold text-white mb-3">Update Status</h2>
                <button onClick={() => handleStatusUpdate(nextStatus)} disabled={actionLoading}
                  className="btn-primary w-full">
                  {actionLoading ? <Spinner size="sm" /> : `Mark as ${nextStatus.replace('_', ' ')}`}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  )
}

const InfoRow = ({ label, value }) => (
  <div>
    <p className="text-xs text-slate-500 mb-0.5">{label}</p>
    <p className="text-sm text-slate-200 font-medium">{value}</p>
  </div>
)
