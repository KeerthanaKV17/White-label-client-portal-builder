import { useState } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'
import Badge from '../common/Badge'
import DeliverableItem from './DeliverableItem'
import { formatDate } from '../../utils/formatters'

export default function MilestoneList({ milestones = [], onUpdateDeliverable, userRole }) {
  const [expanded, setExpanded] = useState(null)

  return (
    <div className="space-y-3">
      {milestones.map(ms => (
        <div key={ms.id} className="card overflow-hidden">
          <button
            onClick={() => setExpanded(expanded === ms.id ? null : ms.id)}
            className="w-full flex items-center justify-between p-4 text-left hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
                ms.status === 'completed' ? 'bg-green-500' :
                ms.status === 'in_progress' ? 'bg-blue-500' : 'bg-gray-300'
              }`} />
              <div>
                <p className="font-medium text-gray-900 dark:text-white">{ms.title}</p>
                {ms.due_date && <p className="text-xs text-gray-500 mt-0.5">Due {formatDate(ms.due_date)}</p>}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Badge status={ms.status} />
              {expanded === ms.id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </div>
          </button>

          {expanded === ms.id && (
            <div className="px-4 pb-4 space-y-2 border-t border-gray-100 dark:border-gray-800 pt-3">
              {ms.deliverables?.length === 0 && (
                <p className="text-sm text-gray-400 text-center py-3">No deliverables yet</p>
              )}
              {ms.deliverables?.map(d => (
                <DeliverableItem
                  key={d.id}
                  deliverable={d}
                  userRole={userRole}
                  onUpdate={onUpdateDeliverable}
                />
              ))}
            </div>
          )}
        </div>
      ))}
      {milestones.length === 0 && (
        <p className="text-sm text-gray-400 text-center py-8">No milestones added yet</p>
      )}
    </div>
  )
}
