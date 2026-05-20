import { statusColor } from '../../utils/formatters'

export default function Badge({ status, label }) {
  const cls = statusColor[status] || 'badge-gray'
  return <span className={cls}>{label || status?.replace(/_/g, ' ')}</span>
}
