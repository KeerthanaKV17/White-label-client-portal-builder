import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { Plus, FolderKanban, Calendar, Loader2, ArrowRight } from 'lucide-react'
import { useProjects, useCreateProject } from '../../hooks/useProjects'
import { useClients } from '../../hooks/useClients'
import Modal from '../../components/common/Modal'
import Badge from '../../components/common/Badge'
import EmptyState from '../../components/common/EmptyState'
import Loader from '../../components/common/Loader'
import { formatDate, formatCurrency } from '../../utils/formatters'

export default function Projects() {
  const [showCreate, setShowCreate] = useState(false)
  const { data, isLoading } = useProjects()
  const { data: clientsData } = useClients()
  const createProject = useCreateProject()
  const { register, handleSubmit, reset } = useForm()

  const projects = data?.items || data || []
  const clients = clientsData?.items || clientsData || []

  const onSubmit = async (data) => {
    await createProject.mutateAsync(data)
    reset()
    setShowCreate(false)
  }

  if (isLoading) return <Loader size="lg" className="min-h-[400px]" />

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Projects</h1>
          <p className="text-sm text-gray-500 mt-0.5">{projects.length} project{projects.length !== 1 ? 's' : ''}</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary">
          <Plus size={16} /> New Project
        </button>
      </div>

      {projects.length === 0 ? (
        <EmptyState icon={FolderKanban} title="No projects yet" description="Create your first project to start tracking work" action={<button onClick={() => setShowCreate(true)} className="btn-primary">Create Project</button>} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {projects.map(project => (
            <Link key={project.id} to={`/dashboard/projects/${project.id}`} className="card p-5 hover:shadow-md transition-all hover:border-indigo-200 dark:hover:border-indigo-800 group">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-900 dark:text-white truncate group-hover:text-indigo-600 transition-colors">{project.name}</h3>
                  {project.description && <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{project.description}</p>}
                </div>
                <ArrowRight size={16} className="text-gray-400 group-hover:text-indigo-500 transition-colors ml-2 flex-shrink-0" />
              </div>
              <div className="space-y-2 text-xs text-gray-500">
                {project.end_date && (
                  <div className="flex items-center gap-1.5">
                    <Calendar size={12} />
                    Due {formatDate(project.end_date)}
                  </div>
                )}
                {project.budget && (
                  <div className="font-medium text-gray-700 dark:text-gray-300">{formatCurrency(project.budget)}</div>
                )}
              </div>
              <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between">
                <Badge status={project.status} />
                <span className="text-xs text-gray-400">{project.milestones?.length || 0} milestones</span>
              </div>
            </Link>
          ))}
        </div>
      )}

      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="New Project">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">Project Name *</label>
            <input {...register('name', { required: true })} className="input-base" placeholder="Website Redesign" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Client *</label>
            <select {...register('client_id', { required: true })} className="input-base">
              <option value="">Select a client</option>
              {clients.map(c => <option key={c.id} value={c.id}>{c.contact_name} {c.company_name ? `(${c.company_name})` : ''}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Description</label>
            <textarea {...register('description')} rows={3} className="input-base resize-none" placeholder="Project overview..." />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">Start Date</label>
              <input {...register('start_date')} type="date" className="input-base" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">End Date</label>
              <input {...register('end_date')} type="date" className="input-base" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Budget ($)</label>
            <input {...register('budget')} type="number" step="0.01" className="input-base" placeholder="0.00" />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setShowCreate(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={createProject.isPending} className="btn-primary">
              {createProject.isPending ? <Loader2 size={15} className="animate-spin" /> : 'Create Project'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
