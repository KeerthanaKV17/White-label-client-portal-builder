import { Link } from 'react-router-dom'
import { Calendar, ArrowRight } from 'lucide-react'
import Badge from '../common/Badge'
import { formatDate, formatCurrency } from '../../utils/formatters'

export default function ProjectCard({ project, basePath = '/dashboard' }) {
  return (
    <Link
      to={`${basePath}/projects/${project.id}`}
      className="card p-5 hover:shadow-md transition-all hover:border-indigo-200 dark:hover:border-indigo-800 group block"
    >
      <div className="flex items-start justify-between mb-2">
        <h3 className="font-semibold text-gray-900 dark:text-white group-hover:text-indigo-600 transition-colors truncate pr-2">
          {project.name}
        </h3>
        <ArrowRight size={15} className="text-gray-400 group-hover:text-indigo-500 transition-colors flex-shrink-0" />
      </div>
      {project.description && (
        <p className="text-xs text-gray-500 mb-3 line-clamp-2">{project.description}</p>
      )}
      <div className="space-y-1.5 text-xs text-gray-500 mb-3">
        {project.end_date && (
          <div className="flex items-center gap-1.5">
            <Calendar size={11} /> Due {formatDate(project.end_date)}
          </div>
        )}
        {project.budget && (
          <div className="font-medium text-gray-700 dark:text-gray-300">{formatCurrency(project.budget)}</div>
        )}
      </div>
      <div className="pt-3 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between">
        <Badge status={project.status} />
        <span className="text-xs text-gray-400">
          {project.milestones?.filter(m => m.status === 'completed').length || 0}/
          {project.milestones?.length || 0} milestones
        </span>
      </div>
    </Link>
  )
}
