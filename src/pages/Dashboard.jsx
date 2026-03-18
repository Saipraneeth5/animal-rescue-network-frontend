import { useSelector } from 'react-redux'
import UserDashboard      from './dashboards/UserDashboard'
import VolunteerDashboard from './dashboards/VolunteerDashboard'
import AdminDashboard     from './dashboards/AdminDashboard'

export default function Dashboard() {
  const { user } = useSelector((s) => s.auth)
  if (user?.role === 'VOLUNTEER') return <VolunteerDashboard />
  if (user?.role === 'ADMIN')     return <AdminDashboard />
  return <UserDashboard />
}
