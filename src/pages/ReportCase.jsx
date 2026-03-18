import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { createCase } from '../features/cases/caseSlice'
import { useGeoLocation } from '../hooks/useGeoLocation'
import AppShell from '../components/layout/AppShell'
import Spinner from '../components/common/Spinner'
import { toast } from 'react-toastify'

export default function ReportCase() {
  const dispatch  = useDispatch()
  const navigate  = useNavigate()
  const { loading, error } = useSelector((s) => s.cases)
  const { register, handleSubmit, formState: { errors }, setValue } = useForm({ defaultValues: { emergencyLevel: 'MEDIUM' } })
  const { location: geo, loading: geoLoading, getLocation } = useGeoLocation()
  const [preview, setPreview] = useState(null)

  useEffect(() => { if (geo) { setValue('latitude', geo.lat); setValue('longitude', geo.lng) } }, [geo])
  useEffect(() => { if (error) toast.error(error) }, [error])

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (file) setPreview(URL.createObjectURL(file))
  }

  const onSubmit = async (data) => {
    if (!data.image?.[0]) { toast.error('Please upload an image'); return }
    if (!data.latitude || !data.longitude) { toast.error('Please share your location'); return }

    const fd = new FormData()
    fd.append('image',          data.image[0])
    fd.append('title',          data.title)
    fd.append('description',    data.description)
    fd.append('animalType',     data.animalType)
    fd.append('emergencyLevel', data.emergencyLevel)
    fd.append('latitude',       data.latitude)
    fd.append('longitude',      data.longitude)
    fd.append('address',        data.address || '')

    const result = await dispatch(createCase(fd))
    if (!result.error) {
      toast.success('🐾 Case reported successfully!')
      navigate('/dashboard')
    }
  }

  return (
    <AppShell>
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <h1 className="font-heading text-2xl font-bold text-white">Report a Rescue Case</h1>
          <p className="text-slate-400 text-sm mt-1">Fill in the details to alert nearby volunteers</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">

          {/* Image upload */}
          <div className="card">
            <h2 className="font-heading font-semibold text-white mb-4">📸 Animal Photo</h2>
            <label className={`relative flex flex-col items-center justify-center w-full rounded-xl border-2 border-dashed cursor-pointer transition-all
              ${preview ? 'border-forest-600' : 'border-slate-700 hover:border-forest-600/50'}`}
              style={{ minHeight: preview ? 'auto' : '160px' }}>
              {preview ? (
                <div className="w-full relative group">
                  <img src={preview} alt="preview" className="w-full rounded-xl object-cover max-h-64" />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 rounded-xl flex items-center justify-center transition-opacity">
                    <p className="text-white text-sm font-medium">Click to change</p>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2 p-8">
                  <div className="w-12 h-12 bg-slate-700 rounded-xl flex items-center justify-center">
                    <svg className="w-6 h-6 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <p className="text-slate-400 text-sm">Click to upload photo</p>
                  <p className="text-slate-600 text-xs">JPG, PNG, WEBP up to 5MB</p>
                </div>
              )}
              <input type="file" accept="image/*" className="sr-only"
                {...register('image', { required: 'Image is required' })}
                onChange={(e) => { register('image').onChange(e); handleImageChange(e) }}
              />
            </label>
            {errors.image && <p className="text-crimson-400 text-xs mt-2">{errors.image.message}</p>}
          </div>

          {/* Case details */}
          <div className="card space-y-4">
            <h2 className="font-heading font-semibold text-white mb-2">📋 Case Details</h2>

            <div>
              <label className="label">Case Title</label>
              <input type="text" className={`input-field ${errors.title ? 'ring-2 ring-crimson-500' : ''}`}
                placeholder="e.g. Injured dog near Banjara Hills"
                {...register('title', { required: 'Title is required' })} />
              {errors.title && <p className="text-crimson-400 text-xs mt-1">{errors.title.message}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Animal Type</label>
                <input type="text" className={`input-field ${errors.animalType ? 'ring-2 ring-crimson-500' : ''}`}
                  placeholder="Dog, Cat, Bird..."
                  {...register('animalType', { required: 'Required' })} />
                {errors.animalType && <p className="text-crimson-400 text-xs mt-1">{errors.animalType.message}</p>}
              </div>
              <div>
                <label className="label">Emergency Level</label>
                <select className="input-field" {...register('emergencyLevel')}>
                  <option value="HIGH">🔴 HIGH</option>
                  <option value="MEDIUM">🟠 MEDIUM</option>
                  <option value="LOW">🟢 LOW</option>
                </select>
              </div>
            </div>

            <div>
              <label className="label">Description</label>
              <textarea rows={4} className={`input-field resize-none ${errors.description ? 'ring-2 ring-crimson-500' : ''}`}
                placeholder="Describe the animal's condition, injuries, behaviour..."
                {...register('description', { required: 'Description is required' })} />
              {errors.description && <p className="text-crimson-400 text-xs mt-1">{errors.description.message}</p>}
            </div>
          </div>

          {/* Location */}
          <div className="card space-y-4">
            <h2 className="font-heading font-semibold text-white mb-2">📍 Location</h2>

            <button type="button" onClick={getLocation} disabled={geoLoading}
              className={`w-full py-3 rounded-xl border-2 border-dashed transition-all text-sm font-medium flex items-center justify-center gap-2
                ${geo ? 'border-forest-600 bg-forest-900/20 text-forest-400' : 'border-slate-700 text-slate-400 hover:border-forest-600/50 hover:text-forest-400'}`}>
              {geoLoading ? <><Spinner size="sm" /> Getting GPS location...</> :
               geo ? `✅ Location captured — ${geo.lat.toFixed(5)}, ${geo.lng.toFixed(5)}` :
               '📍 Auto-detect my location'}
            </button>

            <div>
              <label className="label">Address / Landmark (optional)</label>
              <input type="text" className="input-field"
                placeholder="Near Hussain Sagar Lake, Hyderabad"
                {...register('address')} />
            </div>

            {/* Hidden fields */}
            <input type="hidden" {...register('latitude')} />
            <input type="hidden" {...register('longitude')} />
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-base">
            {loading ? <><Spinner size="sm" /> Reporting Case...</> : '🚨 Report Rescue Case'}
          </button>
        </form>
      </div>
    </AppShell>
  )
}
