import { STATUS_COLORS, STATUS_LABELS } from '../../utils/helpers'

const StatusBadge = ({ status }) => (
  <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${STATUS_COLORS[status] || ''}`}>
    <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse-dot" />
    {STATUS_LABELS[status] || status}
  </span>
)

export default StatusBadge
