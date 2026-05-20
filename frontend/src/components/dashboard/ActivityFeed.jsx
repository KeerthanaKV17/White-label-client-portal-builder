import { fromNow } from '../../utils/formatters'
import Avatar from '../common/Avatar'

export default function ActivityFeed({ activities = [] }) {
  if (activities.length === 0) {
    return <p className="text-sm text-gray-400 text-center py-6">No recent activity</p>
  }
  return (
    <ul className="space-y-4">
      {activities.map((item, i) => (
        <li key={i} className="flex items-start gap-3">
          <Avatar name={item.user} size="sm" />
          <div className="flex-1 min-w-0">
            <p className="text-sm text-gray-700 dark:text-gray-300">
              <span className="font-medium">{item.user}</span> {item.action}
            </p>
            <p className="text-xs text-gray-400 mt-0.5">{fromNow(item.timestamp)}</p>
          </div>
        </li>
      ))}
    </ul>
  )
}
