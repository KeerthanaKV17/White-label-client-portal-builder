import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Plus, Search, Mail, Phone, Building, Loader2, Trash2, UserPlus, Users } from 'lucide-react'
import { useClients, useCreateClient, useDeleteClient, useInviteClient } from '../../hooks/useClients'
import Modal from '../../components/common/Modal'
import Avatar from '../../components/common/Avatar'
import EmptyState from '../../components/common/EmptyState'
import Loader from '../../components/common/Loader'

export default function Clients() {
  const [search, setSearch] = useState('')
  const [showCreate, setShowCreate] = useState(false)
  const { data, isLoading } = useClients()
  const createClient = useCreateClient()
  const deleteClient = useDeleteClient()
  const inviteClient = useInviteClient()
  const { register, handleSubmit, reset } = useForm()

  const clients = (data?.items || data || []).filter(c =>
    c.contact_name?.toLowerCase().includes(search.toLowerCase()) ||
    c.email?.toLowerCase().includes(search.toLowerCase()) ||
    c.company_name?.toLowerCase().includes(search.toLowerCase())
  )

  const onSubmit = async (formData) => {
    await createClient.mutateAsync(formData)
    reset()
    setShowCreate(false)
  }

  if (isLoading) return <Loader size="lg" className="min-h-[400px]" />

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Clients</h1>
          <p className="text-sm text-gray-500 mt-0.5">{clients.length} client{clients.length !== 1 ? 's' : ''}</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary">
          <Plus size={16} /> Add Client
        </button>
      </div>

      <div className="relative">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
        <input value={search} onChange={e => setSearch(e.target.value)} className="input-base pl-10" placeholder="Search clients..." />
      </div>

      {clients.length === 0 ? (
        <EmptyState icon={Users} title="No clients yet" description="Add your first client to get started" action={<button onClick={() => setShowCreate(true)} className="btn-primary">Add Client</button>} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {clients.map(client => (
            <div key={client.id} className="card p-5 hover:shadow-md transition-shadow group">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <Avatar name={client.contact_name} />
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white">{client.contact_name}</p>
                    {client.company_name && <p className="text-xs text-gray-500">{client.company_name}</p>}
                  </div>
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => inviteClient.mutate(client.id)} className="p-1.5 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-950/30 text-indigo-500" title="Invite">
                    <UserPlus size={14} />
                  </button>
                  <button onClick={() => deleteClient.mutate(client.id)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 text-red-500" title="Delete">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <div className="space-y-1.5 text-sm text-gray-600 dark:text-gray-400">
                <div className="flex items-center gap-2"><Mail size={13} />{client.email}</div>
                {client.phone && <div className="flex items-center gap-2"><Phone size={13} />{client.phone}</div>}
              </div>
              <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-800">
                <span className={`text-xs px-2 py-0.5 rounded-full ${client.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                  {client.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="Add Client">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">Contact Name *</label>
              <input {...register('contact_name', { required: true })} className="input-base" placeholder="Jane Doe" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Company Name</label>
              <input {...register('company_name')} className="input-base" placeholder="Acme Inc." />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Email *</label>
            <input {...register('email', { required: true })} type="email" className="input-base" placeholder="jane@example.com" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Phone</label>
            <input {...register('phone')} className="input-base" placeholder="+1 555 000 0000" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Notes</label>
            <textarea {...register('notes')} rows={3} className="input-base resize-none" placeholder="Internal notes..." />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setShowCreate(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={createClient.isPending} className="btn-primary">
              {createClient.isPending ? <Loader2 size={15} className="animate-spin" /> : 'Add Client'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
