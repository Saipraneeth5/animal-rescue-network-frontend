import { Routes, Route } from 'react-router-dom'
import ProtectedRoute from './ProtectedRoute'

import Home       from '../pages/Home'
import Login      from '../pages/Login'
import Register   from '../pages/Register'
import Dashboard  from '../pages/Dashboard'
import ReportCase from '../pages/ReportCase'
import CaseDetails from '../pages/CaseDetails'
import Donation   from '../pages/Donation'
import Profile    from '../pages/Profile'
import NotFound   from '../pages/NotFound'

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/"         element={<Home />} />
      <Route path="/login"    element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/cases/:id" element={<ProtectedRoute><CaseDetails /></ProtectedRoute>} />
      <Route path="/profile"   element={<ProtectedRoute><Profile /></ProtectedRoute>} />

      <Route path="/report" element={<ProtectedRoute roles={['USER']}><ReportCase /></ProtectedRoute>} />
      <Route path="/donate" element={<ProtectedRoute roles={['USER','VOLUNTEER']}><Donation /></ProtectedRoute>} />

      {/* /admin redirects to /dashboard (admin sees admin view there) */}
      <Route path="/admin" element={<ProtectedRoute roles={['ADMIN']}><Dashboard /></ProtectedRoute>} />

      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
