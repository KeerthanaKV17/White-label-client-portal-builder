import Avatar from '../common/Avatar'
import { fromNow } from '../../utils/formatters'

export default function ChatList({ projects = [], onSelect, selectedId }) {
  return (
    <div className="space-y-1">
      {projects.map(p => (
        <button
          key={p.id}
          onClick={() => onSelect(p)}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors ${
            selectedId === p.id
              ? 'bg-indigo-50 dark:bg-indigo-950/40'
              : 'hover:bg-gray-50 dark:hover:bg-gray-800'
          }`}
        >
          <Avatar name={p.name} size="sm" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{p.name}</p>
            <p className="text-xs text-gray-500 truncate">Click to open chat</p>
          </div>
        </button>
      ))}
      {projects.length === 0 && (
        <p className="text-sm text-gray-400 text-center py-6">No projects yet</p>
      )}
    </div>
  )
}
