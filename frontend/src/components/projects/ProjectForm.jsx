import { useForm } from 'react-hook-form'
import { Loader2 } from 'lucide-react'

export default function ProjectForm({ onSubmit, onCancel, clients = [], isLoading }) {
  const { register, handleSubmit } = useForm()

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-1.5">Project Name *</label>
        <input {...register('name', { required: true })} className="input-base" placeholder="Website Redesign" />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1.5">Client *</label>
        <select {...register('client_id', { required: true })} className="input-base">
          <option value="">Select a client</option>
          {clients.map(c => (
            <option key={c.id} value={c.id}>
              {c.contact_name}{c.company_name ? ` (${c.company_name})` : ''}
            </option>
          ))}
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
        <button type="button" onClick={onCancel} className="btn-secondary">Cancel</button>
        <button type="submit" disabled={isLoading} className="btn-primary">
          {isLoading ? <Loader2 size={15} className="animate-spin" /> : 'Create Project'}
        </button>
      </div>
    </form>
  )
}
