import { Link } from 'react-router-dom'
import { FolderKanban, Calendar, ArrowRight } from 'lucide-react'
import { useProjects } from '../../hooks/useProjects'
import Badge from '../../components/common/Badge'
import EmptyState from '../../components/common/EmptyState'
import Loader from '../../components/common/Loader'
import { formatDate, formatCurrency } from '../../utils/formatters'

export default function ClientProjects() {
  const { data, isLoading } = useProjects()
  const projects = Array.isArray(data) ? data : data?.items || []

  if (isLoading) return <Loader size="lg" className="min-h-[400px]" />

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Projects</h1>
        <p className="text-sm text-gray-500 mt-0.5">{projects.length} project{projects.length !== 1 ? 's' : ''}</p>
      </div>

      {projects.length === 0 ? (
        <EmptyState icon={FolderKanban} title="No projects yet" description="Your agency will assign projects to you here" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {projects.map(project => (
            <Link key={project.id} to={`/portal/projects/${project.id}`} className="card p-5 hover:shadow-md transition-all hover:border-indigo-200 dark:hover:border-indigo-800 group">
              <div className="flex items-start justify-between mb-3">
                <h3 className="font-semibold text-gray-900 dark:text-white group-hover:text-indigo-600 transition-colors">{project.name}</h3>
                <ArrowRight size={16} className="text-gray-400 group-hover:text-indigo-500 transition-colors flex-shrink-0 ml-2" />
              </div>
              {project.description && <p className="text-xs text-gray-500 mb-3 line-clamp-2">{project.description}</p>}
              <div className="space-y-1.5 text-xs text-gray-500 mb-3">
                {project.end_date && <div className="flex items-center gap-1.5"><Calendar size={11} />Due {formatDate(project.end_date)}</div>}
                {project.budget && <div className="font-medium text-gray-700 dark:text-gray-300">{formatCurrency(project.budget)}</div>}
              </div>
              <div className="pt-3 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between">
                <Badge status={project.status} />
                <span className="text-xs text-gray-400">{project.milestones?.filter(m => m.status === 'completed').length || 0}/{project.milestones?.length || 0} done</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
