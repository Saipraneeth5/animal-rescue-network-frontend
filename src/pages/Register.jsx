import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { registerUser, clearError } from '../features/auth/authSlice'
import { toast } from 'react-toastify'
import Spinner from '../components/common/Spinner'
import { useGeoLocation } from '../hooks/useGeoLocation'

export default function Register() {
  const dispatch  = useDispatch()
  const navigate  = useNavigate()
  const { user, loading, error } = useSelector((s) => s.auth)
  const { register, handleSubmit, watch, formState: { errors } } = useForm({ defaultValues: { role: 'USER' } })
  const { location: geo, loading: geoLoading, getLocation } = useGeoLocation()
  const role = watch('role')

  useEffect(() => { if (user) navigate('/dashboard') }, [user])
  useEffect(() => { if (error) toast.error(error) }, [error])
  useEffect(() => () => dispatch(clearError()), [])

  const onSubmit = (data) => {
    const payload = { ...data }
    if (geo && role === 'VOLUNTEER') {
      payload.longitude = geo.lng
      payload.latitude  = geo.lat
    }
    dispatch(registerUser(payload))
  }

  return (
    <div className="min-h-screen bg-[#0f1923] flex items-center justify-center p-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-96 h-96 bg-forest-500/5 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-md animate-slide-up">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-forest-500/15 border border-forest-500/30 rounded-2xl mb-4">
            <span className="text-2xl">🐾</span>
          </div>
          <h1 className="font-heading text-3xl font-bold text-white">Create account</h1>
          <p className="text-slate-400 mt-2 text-sm">Join the Animal Rescue Network</p>
        </div>

        <div className="card">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Role selector */}
            <div>
              <label className="label">I am a</label>
              <div className="grid grid-cols-2 gap-2">
                {['USER', 'VOLUNTEER'].map((r) => (
                  <label key={r} className={`flex items-center gap-2 p-3 rounded-xl border cursor-pointer transition-all ${
                    role === r ? 'border-forest-500 bg-forest-500/10 text-forest-400' : 'border-slate-700 text-slate-400 hover:border-slate-600'
                  }`}>
                    <input type="radio" value={r} className="sr-only" {...register('role')} />
                    <span className="text-lg">{r === 'USER' ? '👤' : '🦺'}</span>
                    <span className="text-sm font-medium capitalize">{r.toLowerCase()}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="label">Full name</label>
              <input
                type="text"
                className={`input-field ${errors.name ? 'ring-2 ring-crimson-500' : ''}`}
                placeholder="Your full name"
                {...register('name', { required: 'Name is required' })}
              />
              {errors.name && <p className="text-crimson-400 text-xs mt-1">{errors.name.message}</p>}
            </div>

            <div>
              <label className="label">Email address</label>
              <input
                type="email"
                className={`input-field ${errors.email ? 'ring-2 ring-crimson-500' : ''}`}
                placeholder="you@example.com"
                {...register('email', {
                  required: 'Email is required',
                  pattern: { value: /\S+@\S+\.\S+/, message: 'Invalid email' }
                })}
              />
              {errors.email && <p className="text-crimson-400 text-xs mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <label className="label">Phone (optional)</label>
              <input
                type="tel"
                className="input-field"
                placeholder="+91 98765 43210"
                {...register('phone')}
              />
            </div>

            <div>
              <label className="label">Password</label>
              <input
                type="password"
                className={`input-field ${errors.password ? 'ring-2 ring-crimson-500' : ''}`}
                placeholder="Minimum 6 characters"
                {...register('password', {
                  required: 'Password is required',
                  minLength: { value: 6, message: 'At least 6 characters' }
                })}
              />
              {errors.password && <p className="text-crimson-400 text-xs mt-1">{errors.password.message}</p>}
            </div>

            {/* Volunteer: share location */}
            {role === 'VOLUNTEER' && (
              <div className="bg-forest-900/20 border border-forest-700/30 rounded-xl p-3">
                <p className="text-xs text-forest-300 mb-2 font-medium">
                  📍 Share your location so you can be matched with nearby cases
                </p>
                <button
                  type="button"
                  onClick={getLocation}
                  disabled={geoLoading}
                  className="btn-outline text-sm py-2 w-full"
                >
                  {geoLoading ? <><Spinner size="sm" /> Getting location...</> :
                   geo ? `✅ Location captured (${geo.lat.toFixed(4)}, ${geo.lng.toFixed(4)})` :
                   '📍 Share my location'}
                </button>
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full mt-2">
              {loading ? <><Spinner size="sm" /> Creating account...</> : 'Create account'}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-slate-500 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-forest-400 hover:text-forest-300 font-medium">Sign in</Link>
        </p>
      </div>
    </div>
  )
}
