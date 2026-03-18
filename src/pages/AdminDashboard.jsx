import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchDonations, verifyDonation } from '../features/donations/donationSlice'
import { adminAPI } from '../services/api'
import AppShell from '../components/layout/AppShell'
import Spinner from '../components/common/Spinner'
import StatusBadge from '../components/common/StatusBadge'
import { formatDate } from '../utils/helpers'
import { toast } from 'react-toastify'

const tabs = ['Overview', 'Users', 'Cases', 'Donations']

export default function AdminDashboard() {
  const dispatch  = useDispatch()
  const { list: donations, loading: donLoading } = useSelector((s) => s.donations)
  const [activeTab, setActiveTab] = useState('Overview')
  const [stats,  setStats]  = useState(null)
  const [users,  setUsers]  = useState([])
  const [cases,  setCases]  = useState([])
  const [loading, setLoading] = useState(false)
  const [donStatus, setDonStatus] = useState('ALL')
  const [rejectId,  setRejectId]  = useState(null)
  const [rejectReason, setRejectReason] = useState('')

  useEffect(() => {
    setLoading(true)
    adminAPI.getStats().then(r => setStats(r.data.data.stats)).finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (activeTab === 'Users' && users.length === 0) {
      adminAPI.getUsers().then(r => setUsers(r.data.data.users))
    }
    if (activeTab === 'Donations') {
      const p = {}
      if (donStatus !== 'ALL') p.status = donStatus
      dispatch(fetchDonations(p))
    }
  }, [activeTab, donStatus])

  const handleToggleUser = async (id) => {
    await adminAPI.toggleUser(id)
    const r = await adminAPI.getUsers()
    setUsers(r.data.data.users)
    toast.success('User status updated')
  }

  const handleVerify = async (id, status) => {
    if (status === 'REJECTED' && !rejectReason) { toast.error('Enter rejection reason'); return }
    const result = await dispatch(verifyDonation({ id, data: { status, rejectionReason: rejectReason } }))
    if (!result.error) {
      toast.success(`Donation ${status.toLowerCase()}`)
      setRejectId(null)
      setRejectReason('')
    }
  }

  return (
    <AppShell>
      <div className="mb-8">
        <h1 className="font-heading text-2xl font-bold text-white">⚙️ Admin Dashboard</h1>
        <p className="text-slate-400 text-sm mt-1">Manage users, cases and donations</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-800/60 rounded-xl p-1 mb-6 w-fit">
        {tabs.map(t => (
          <button key={t} onClick={() => setActiveTab(t)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === t ? 'bg-forest-500 text-white' : 'text-slate-400 hover:text-white'
            }`}>
            {t}
          </button>
        ))}
      </div>

      {/* Overview */}
      {activeTab === 'Overview' && (
        loading ? <div className="flex justify-center py-20"><Spinner size="lg" /></div> :
        stats && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {[
              { label: 'Total Users',      value: stats.totalUsers,      icon: '👤', color: 'bg-blue-900/30' },
              { label: 'Volunteers',       value: stats.totalVolunteers,  icon: '🦺', color: 'bg-forest-900/30' },
              { label: 'Total Cases',      value: stats.totalCases,       icon: '📋', color: 'bg-slate-700/40' },
              { label: 'Open Cases',       value: stats.openCases,        icon: '🚨', color: 'bg-crimson-900/30' },
              { label: 'Closed Cases',     value: stats.closedCases,      icon: '✅', color: 'bg-forest-900/30' },
            ].map(s => (
              <div key={s.label} className={`card ${s.color}`}>
                <p className="text-3xl mb-2">{s.icon}</p>
                <p className="font-heading text-2xl font-bold text-white">{s.value}</p>
                <p className="text-xs text-slate-400 mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        )
      )}

      {/* Users */}
      {activeTab === 'Users' && (
        <div className="card overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-700 bg-slate-800/60">
                  <th className="text-left text-slate-400 font-medium px-5 py-3">Name</th>
                  <th className="text-left text-slate-400 font-medium px-5 py-3">Email</th>
                  <th className="text-left text-slate-400 font-medium px-5 py-3">Role</th>
                  <th className="text-left text-slate-400 font-medium px-5 py-3">Status</th>
                  <th className="text-left text-slate-400 font-medium px-5 py-3">Joined</th>
                  <th className="text-left text-slate-400 font-medium px-5 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {users.map(u => (
                  <tr key={u._id} className="hover:bg-slate-800/30">
                    <td className="px-5 py-3 text-white font-medium">{u.name}</td>
                    <td className="px-5 py-3 text-slate-400">{u.email}</td>
                    <td className="px-5 py-3">
                      <span className="text-xs bg-slate-700 text-slate-300 px-2 py-0.5 rounded-full">{u.role}</span>
                    </td>
                    <td className="px-5 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${u.isActive ? 'bg-forest-900/40 text-forest-400' : 'bg-crimson-900/30 text-crimson-400'}`}>
                        {u.isActive ? 'Active' : 'Banned'}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-slate-500 text-xs">{formatDate(u.createdAt)}</td>
                    <td className="px-5 py-3">
                      <button onClick={() => handleToggleUser(u._id)}
                        className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-all ${
                          u.isActive ? 'bg-crimson-900/30 text-crimson-400 hover:bg-crimson-900/50' : 'bg-forest-900/30 text-forest-400 hover:bg-forest-900/50'
                        }`}>
                        {u.isActive ? 'Ban' : 'Unban'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {users.length === 0 && <p className="text-center text-slate-500 py-10">No users found</p>}
          </div>
        </div>
      )}

      {/* Donations */}
      {activeTab === 'Donations' && (
        <div className="space-y-4">
          {/* Status filter */}
          <div className="flex gap-1 bg-slate-800/60 rounded-xl p-1 w-fit">
            {['ALL','PENDING','VERIFIED','REJECTED'].map(s => (
              <button key={s} onClick={() => setDonStatus(s)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  donStatus === s ? 'bg-forest-500 text-white' : 'text-slate-400 hover:text-white'
                }`}>{s}</button>
            ))}
          </div>

          {donLoading ? <div className="flex justify-center py-10"><Spinner /></div> : (
            <div className="space-y-3">
              {donations.map(d => (
                <div key={d._id} className="card">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-4">
                      {d.screenshot && (
                        <img src={d.screenshot} alt="screenshot" className="w-16 h-16 rounded-lg object-cover flex-shrink-0 bg-slate-700" />
                      )}
                      <div>
                        <p className="font-heading font-semibold text-white">{d.donorName}</p>
                        <p className="text-forest-400 font-mono font-bold text-lg">₹{d.amount}</p>
                        <p className="text-xs text-slate-500 font-mono">TXN: {d.transactionId}</p>
                        <p className="text-xs text-slate-600 mt-1">{formatDate(d.createdAt)}</p>
                        {d.message && <p className="text-xs text-slate-400 mt-1">"{d.message}"</p>}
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
                          <button onClick={() => handleVerify(d._id, 'VERIFIED')}
                            className="btn-primary text-xs py-1.5 px-3">✅ Verify</button>
                          <button onClick={() => setRejectId(d._id)}
                            className="btn-danger text-xs py-1.5 px-3">✗ Reject</button>
                        </div>
                      )}

                      {rejectId === d._id && (
                        <div className="flex flex-col gap-2 w-full sm:w-56">
                          <input
                            value={rejectReason}
                            onChange={e => setRejectReason(e.target.value)}
                            className="input-field text-xs py-1.5"
                            placeholder="Rejection reason"
                          />
                          <div className="flex gap-2">
                            <button onClick={() => handleVerify(d._id, 'REJECTED')}
                              className="btn-danger text-xs py-1 flex-1">Confirm</button>
                            <button onClick={() => setRejectId(null)}
                              className="btn-secondary text-xs py-1 flex-1">Cancel</button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              {donations.length === 0 && (
                <p className="text-center text-slate-500 py-10">No donations found</p>
              )}
            </div>
          )}
        </div>
      )}
    </AppShell>
  )
}
