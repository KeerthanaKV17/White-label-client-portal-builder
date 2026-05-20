import { Link } from 'react-router-dom'
import { Plus, UserPlus, Receipt, FolderKanban } from 'lucide-react'

const actions = [
  { label: 'New Project', icon: FolderKanban, to: '/dashboard/projects', color: 'indigo' },
  { label: 'Add Client',  icon: UserPlus,     to: '/dashboard/clients',  color: 'purple' },
  { label: 'New Invoice', icon: Receipt,       to: '/dashboard/invoices', color: 'green'  },
]

export default function QuickActions() {
  return (
    <div className="flex flex-wrap gap-3">
      {actions.map(({ label, icon: Icon, to, color }) => (
        <Link
          key={label}
          to={to}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all
            bg-${color}-50 dark:bg-${color}-950/30 text-${color}-600 hover:bg-${color}-100 dark:hover:bg-${color}-950/50`}
        >
          <Icon size={15} />
          {label}
        </Link>
      ))}
    </div>
  )
}
