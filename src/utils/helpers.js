export const formatDate = (date) =>
  new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(date))

export const timeAgo = (date) => {
  const seconds = Math.floor((Date.now() - new Date(date)) / 1000)
  if (seconds < 60)  return `${seconds}s ago`
  if (seconds < 3600) return `${Math.floor(seconds/60)}m ago`
  if (seconds < 86400) return `${Math.floor(seconds/3600)}h ago`
  return `${Math.floor(seconds/86400)}d ago`
}

export const STATUS_STEPS = ['REPORTED', 'ASSIGNED', 'ON_THE_WAY', 'RESCUED', 'CLOSED']

export const STATUS_LABELS = {
  REPORTED:   'Reported',
  ASSIGNED:   'Assigned',
  ON_THE_WAY: 'On the Way',
  RESCUED:    'Rescued',
  CLOSED:     'Closed',
}

export const STATUS_COLORS = {
  REPORTED:   'text-slate-400  bg-slate-700/50',
  ASSIGNED:   'text-blue-400   bg-blue-900/30',
  ON_THE_WAY: 'text-ember-400  bg-ember-900/30',
  RESCUED:    'text-forest-400 bg-forest-900/30',
  CLOSED:     'text-slate-500  bg-slate-800/50',
}

export const EMERGENCY_NEXT_STATUS = {
  ASSIGNED:   'ON_THE_WAY',
  ON_THE_WAY: 'RESCUED',
  RESCUED:    'CLOSED',
}
