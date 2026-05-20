import { format, formatDistanceToNow } from 'date-fns'

export const formatDate = (date) => date ? format(new Date(date), 'MMM d, yyyy') : '—'
export const formatDateTime = (date) => date ? format(new Date(date), 'MMM d, yyyy h:mm a') : '—'
export const fromNow = (date) => date ? formatDistanceToNow(new Date(date), { addSuffix: true }) : '—'

export const formatCurrency = (amount, currency = 'USD') =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount || 0)

export const formatFileSize = (bytes) => {
  if (!bytes) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`
}

export const statusColor = {
  active: 'badge-green', draft: 'badge-gray', completed: 'badge-blue',
  on_hold: 'badge-yellow', cancelled: 'badge-red',
  pending: 'badge-yellow', in_progress: 'badge-blue', overdue: 'badge-red',
  paid: 'badge-green', sent: 'badge-blue', submitted: 'badge-blue',
  approved: 'badge-green', rejected: 'badge-red',
}

export const cn = (...classes) => classes.filter(Boolean).join(' ')
