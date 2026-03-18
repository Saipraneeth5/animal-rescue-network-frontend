const EmergencyBadge = ({ level }) => {
  const map = {
    HIGH:   'badge-high',
    MEDIUM: 'badge-medium',
    LOW:    'badge-low',
  }
  return <span className={map[level] || 'badge-low'}>{level}</span>
}

export default EmergencyBadge
