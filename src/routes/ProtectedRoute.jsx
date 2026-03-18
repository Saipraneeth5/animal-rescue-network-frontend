import { Navigate, useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { PageLoader } from '../components/common/Spinner'

export default function ProtectedRoute({ children, roles }) {
  const { user, initialized } = useSelector((s) => s.auth)
  const location = useLocation()

  if (!initialized) return <PageLoader />

  if (!user) return <Navigate to="/login" state={{ from: location }} replace />

  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />
  }

  return children
}
