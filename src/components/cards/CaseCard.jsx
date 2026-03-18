import { Link } from 'react-router-dom'
import EmergencyBadge from '../common/EmergencyBadge'
import StatusBadge from '../common/StatusBadge'
import { timeAgo } from '../../utils/helpers'

export default function CaseCard({ caseData }) {
  const { _id, title, animalType, emergencyLevel, status, image, address, createdAt, reportedBy } = caseData

  return (
    <Link to={`/cases/${_id}`} className="block group">
      <div className="card hover:border-forest-600/50 hover:bg-slate-800/80 transition-all duration-200 group-hover:shadow-glow overflow-hidden p-0">
        {/* Image */}
        <div className="relative h-44 overflow-hidden rounded-t-2xl bg-slate-900">
          {image ? (
            <img src={image} alt={title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-slate-600">
              <svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          )}
          <div className="absolute top-3 left-3 flex gap-2">
            <EmergencyBadge level={emergencyLevel} />
          </div>
        </div>

        {/* Content */}
        <div className="p-4">
          <div className="flex items-start justify-between gap-2 mb-2">
            <h3 className="font-heading font-semibold text-white text-sm leading-snug line-clamp-2 group-hover:text-forest-400 transition-colors">
              {title}
            </h3>
            <StatusBadge status={status} />
          </div>

          <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-3">
            <svg className="w-3.5 h-3.5 text-forest-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span className="truncate">{address || 'Location not specified'}</span>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-600">
            <span className="bg-slate-700/60 px-2 py-0.5 rounded-full font-mono">{animalType}</span>
            <span>{timeAgo(createdAt)}</span>
          </div>
        </div>
      </div>
    </Link>
  )
}
