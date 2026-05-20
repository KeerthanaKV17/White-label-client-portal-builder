import { CheckCircle2, XCircle } from 'lucide-react'
import Badge from '../common/Badge'

export default function DeliverableItem({ deliverable: d, userRole, onUpdate }) {
  return (
    <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-900 dark:text-white">{d.title}</p>
        {d.description && <p className="text-xs text-gray-500 mt-0.5 truncate">{d.description}</p>}
        {d.feedback && <p className="text-xs text-amber-600 dark:text-amber-400 mt-0.5">Feedback: {d.feedback}</p>}
      </div>
      <div className="flex items-center gap-2 ml-3 flex-shrink-0">
        <Badge status={d.status} />
        {d.status === 'submitted' && userRole !== 'client' && (
          <div className="flex gap-1">
            <button
              onClick={() => onUpdate?.({ id: d.id, data: { status: 'approved' } })}
              className="p-1.5 rounded-lg bg-green-100 hover:bg-green-200 text-green-600 transition-colors"
              title="Approve"
            >
              <CheckCircle2 size={14} />
            </button>
            <button
              onClick={() => onUpdate?.({ id: d.id, data: { status: 'rejected' } })}
              className="p-1.5 rounded-lg bg-red-100 hover:bg-red-200 text-red-600 transition-colors"
              title="Reject"
            >
              <XCircle size={14} />
            </button>
          </div>
        )}
        {d.status === 'pending' && userRole === 'client' && (
          <button
            onClick={() => onUpdate?.({ id: d.id, data: { status: 'submitted' } })}
            className="text-xs text-indigo-600 hover:underline"
          >
            Mark Done
          </button>
        )}
      </div>
    </div>
  )
}
