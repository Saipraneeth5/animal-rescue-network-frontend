import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useDispatch, useSelector } from 'react-redux'
import { submitDonation, clearSubmitted } from '../features/donations/donationSlice'
import AppShell from '../components/layout/AppShell'
import Spinner from '../components/common/Spinner'
import { toast } from 'react-toastify'

export default function Donation() {
  const dispatch = useDispatch()
  const { loading, error, submitted } = useSelector((s) => s.donations)
  const { register, handleSubmit, reset, formState: { errors } } = useForm()
  const [screenshotPreview, setScreenshotPreview] = useState(null)

  useEffect(() => { if (error) toast.error(error) }, [error])
  useEffect(() => {
    if (submitted) {
      toast.success('🙏 Donation submitted! Admin will verify shortly.')
      reset()
      setScreenshotPreview(null)
      dispatch(clearSubmitted())
    }
  }, [submitted])

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (file) setScreenshotPreview(URL.createObjectURL(file))
  }

  const onSubmit = (data) => {
    if (!data.screenshot?.[0]) { toast.error('Please upload a payment screenshot'); return }
    const fd = new FormData()
    fd.append('screenshot',   data.screenshot[0])
    fd.append('donorName',    data.donorName)
    fd.append('amount',       data.amount)
    fd.append('transactionId',data.transactionId)
    fd.append('email',        data.email || '')
    fd.append('message',      data.message || '')
    dispatch(submitDonation(fd))
  }

  return (
    <AppShell>
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <h1 className="font-heading text-2xl font-bold text-white">💚 Make a Donation</h1>
          <p className="text-slate-400 text-sm mt-1">Your support saves animal lives</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">

          {/* Payment info */}
          <div className="md:col-span-2 space-y-4">
            <div className="card text-center">
              <div className="w-40 h-40 bg-slate-700 rounded-xl mx-auto flex items-center justify-center mb-3">
                {/* Placeholder QR */}
                <div className="grid grid-cols-5 gap-0.5 p-2">
                  {Array.from({ length: 25 }).map((_, i) => (
                    <div key={i} className={`w-4 h-4 rounded-sm ${Math.random() > 0.4 ? 'bg-white' : 'bg-slate-700'}`} />
                  ))}
                </div>
              </div>
              <p className="text-xs text-slate-500 mb-3">Scan QR to pay</p>
              <div className="space-y-2 text-left">
                <div className="bg-slate-900 rounded-lg p-2.5">
                  <p className="text-xs text-slate-500">UPI ID</p>
                  <p className="text-sm font-mono text-forest-400">rescue@upi</p>
                </div>
                <div className="bg-slate-900 rounded-lg p-2.5">
                  <p className="text-xs text-slate-500">Account</p>
                  <p className="text-sm font-mono text-forest-400">12345678901234</p>
                </div>
                <div className="bg-slate-900 rounded-lg p-2.5">
                  <p className="text-xs text-slate-500">IFSC</p>
                  <p className="text-sm font-mono text-forest-400">SBIN0001234</p>
                </div>
              </div>
            </div>

            <div className="card bg-forest-900/20 border-forest-700/30">
              <p className="text-forest-300 text-xs font-medium mb-1">How it works</p>
              <ol className="text-xs text-slate-400 space-y-1 list-decimal list-inside">
                <li>Pay via UPI / bank transfer</li>
                <li>Fill the form with your details</li>
                <li>Upload payment screenshot</li>
                <li>Admin verifies within 24 hours</li>
              </ol>
            </div>
          </div>

          {/* Form */}
          <div className="md:col-span-3 card">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="label">Your Name</label>
                <input type="text" className={`input-field ${errors.donorName ? 'ring-2 ring-crimson-500' : ''}`}
                  placeholder="Full name"
                  {...register('donorName', { required: 'Name is required' })} />
                {errors.donorName && <p className="text-crimson-400 text-xs mt-1">{errors.donorName.message}</p>}
              </div>

              <div>
                <label className="label">Email (optional)</label>
                <input type="email" className="input-field" placeholder="For receipt"
                  {...register('email', { pattern: { value: /\S+@\S+\.\S+/, message: 'Invalid email' } })} />
                {errors.email && <p className="text-crimson-400 text-xs mt-1">{errors.email.message}</p>}
              </div>

              <div>
                <label className="label">Amount (₹)</label>
                <input type="number" className={`input-field ${errors.amount ? 'ring-2 ring-crimson-500' : ''}`}
                  placeholder="500"
                  {...register('amount', { required: 'Amount is required', min: { value: 1, message: 'Min ₹1' } })} />
                {errors.amount && <p className="text-crimson-400 text-xs mt-1">{errors.amount.message}</p>}
              </div>

              <div>
                <label className="label">Transaction / UTR ID</label>
                <input type="text" className={`input-field font-mono ${errors.transactionId ? 'ring-2 ring-crimson-500' : ''}`}
                  placeholder="TXN / UTR number"
                  {...register('transactionId', { required: 'Transaction ID is required' })} />
                {errors.transactionId && <p className="text-crimson-400 text-xs mt-1">{errors.transactionId.message}</p>}
              </div>

              <div>
                <label className="label">Message (optional)</label>
                <textarea rows={2} className="input-field resize-none" placeholder="Any message..."
                  {...register('message')} />
              </div>

              {/* Screenshot */}
              <div>
                <label className="label">Payment Screenshot</label>
                <label className={`flex flex-col items-center justify-center w-full rounded-xl border-2 border-dashed cursor-pointer transition-all
                  ${screenshotPreview ? 'border-forest-600' : 'border-slate-700 hover:border-forest-600/50'}`}
                  style={{ minHeight: screenshotPreview ? 'auto' : '100px' }}>
                  {screenshotPreview ? (
                    <img src={screenshotPreview} alt="screenshot" className="w-full rounded-xl max-h-40 object-cover" />
                  ) : (
                    <div className="flex flex-col items-center gap-1 p-5 text-slate-500 text-sm">
                      <span className="text-2xl">📎</span>
                      <span>Upload screenshot</span>
                    </div>
                  )}
                  <input type="file" accept="image/*,application/pdf" className="sr-only"
                    {...register('screenshot')}
                    onChange={(e) => { register('screenshot').onChange(e); handleFileChange(e) }} />
                </label>
              </div>

              <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading ? <><Spinner size="sm" /> Submitting...</> : '💚 Submit Donation'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </AppShell>
  )
}
