import { STATUS_STEPS, STATUS_LABELS } from '../../utils/helpers'

export default function StatusTimeline({ currentStatus, compact = false }) {
  const currentIdx = STATUS_STEPS.indexOf(currentStatus)

  if (compact) {
    // Slim progress bar version for cards
    return (
      <div className="flex items-center gap-0.5">
        {STATUS_STEPS.map((step, i) => (
          <div key={step} className={`flex-1 h-1 rounded-full transition-all duration-500 ${
            i < currentIdx  ? 'bg-forest-500' :
            i === currentIdx ? 'bg-forest-400 animate-pulse' :
            'bg-slate-700'
          }`} />
        ))}
      </div>
    )
  }

  return (
    <div className="flex items-center gap-0">
      {STATUS_STEPS.map((step, i) => {
        const done    = i < currentIdx
        const active  = i === currentIdx
        const pending = i > currentIdx

        return (
          <div key={step} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all
                ${active  ? 'border-forest-500 bg-forest-500/20 text-forest-400 shadow-glow' : ''}
                ${done    ? 'border-forest-600 bg-forest-600 text-white' : ''}
                ${pending ? 'border-slate-700 bg-slate-800 text-slate-600' : ''}
              `}>
                {done ? (
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  <span>{i + 1}</span>
                )}
              </div>
              <span className={`text-[10px] mt-1.5 font-medium text-center leading-tight max-w-[60px]
                ${active ? 'text-forest-400' : done ? 'text-forest-600' : 'text-slate-600'}
              `}>
                {STATUS_LABELS[step]}
              </span>
            </div>
            {i < STATUS_STEPS.length - 1 && (
              <div className={`flex-1 h-0.5 mx-1 mb-5 transition-all ${i < currentIdx ? 'bg-forest-600' : 'bg-slate-700'}`} />
            )}
          </div>
        )
      })}
    </div>
  )
}
