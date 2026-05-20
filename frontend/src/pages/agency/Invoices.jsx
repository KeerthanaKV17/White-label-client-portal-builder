import { useState } from 'react'
import { useForm, useFieldArray } from 'react-hook-form'
import { Plus, Receipt, Loader2, ExternalLink, Trash2 } from 'lucide-react'
import { useInvoices, useCreateInvoice, useCreatePaymentLink } from '../../hooks/useInvoices'
import { useClients } from '../../hooks/useClients'
import { useProjects } from '../../hooks/useProjects'
import Modal from '../../components/common/Modal'
import Badge from '../../components/common/Badge'
import EmptyState from '../../components/common/EmptyState'
import Loader from '../../components/common/Loader'
import { formatDate, formatCurrency } from '../../utils/formatters'

export default function Invoices() {
  const [showCreate, setShowCreate] = useState(false)
  const { data, isLoading } = useInvoices()
  const { data: clientsData } = useClients()
  const { data: projectsData } = useProjects()
  const createInvoice = useCreateInvoice()
  const createPaymentLink = useCreatePaymentLink()

  const { register, handleSubmit, control, watch, reset } = useForm({
    defaultValues: { line_items: [{ description: '', quantity: 1, unit_price: 0, amount: 0 }] }
  })
  const { fields, append, remove } = useFieldArray({ control, name: 'line_items' })

  const invoices = data?.items || data || []
  const clients = clientsData?.items || clientsData || []
  const projects = projectsData?.items || projectsData || []

  const onSubmit = async (data) => {
    const items = data.line_items.map(i => ({
      ...i,
      quantity: Number(i.quantity),
      unit_price: Number(i.unit_price),
      amount: Number(i.quantity) * Number(i.unit_price),
    }))
    await createInvoice.mutateAsync({ ...data, line_items: items })
    reset()
    setShowCreate(false)
  }

  if (isLoading) return <Loader size="lg" className="min-h-[400px]" />

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Invoices</h1>
          <p className="text-sm text-gray-500 mt-0.5">{invoices.length} invoice{invoices.length !== 1 ? 's' : ''}</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary"><Plus size={16} />New Invoice</button>
      </div>

      {invoices.length === 0 ? (
        <EmptyState icon={Receipt} title="No invoices yet" description="Create your first invoice" action={<button onClick={() => setShowCreate(true)} className="btn-primary">Create Invoice</button>} />
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-gray-100 dark:border-gray-800">
              {['Invoice #', 'Client', 'Amount', 'Due Date', 'Status', 'Actions'].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
              ))}
            </tr></thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {invoices.map(inv => (
                <tr key={inv.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                  <td className="px-4 py-3 font-mono text-xs font-medium">{inv.invoice_number}</td>
                  <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{clients.find(c => c.id === inv.client_id)?.contact_name || '—'}</td>
                  <td className="px-4 py-3 font-semibold">{formatCurrency(inv.total, inv.currency)}</td>
                  <td className="px-4 py-3 text-gray-500">{formatDate(inv.due_date)}</td>
                  <td className="px-4 py-3"><Badge status={inv.status} /></td>
                  <td className="px-4 py-3">
                    {inv.status === 'draft' && (
                      <button onClick={() => createPaymentLink.mutate(inv.id)} disabled={createPaymentLink.isPending} className="text-xs text-indigo-600 hover:underline flex items-center gap-1">
                        <ExternalLink size={12} /> Send
                      </button>
                    )}
                    {inv.payment_url && (
                      <a href={inv.payment_url} target="_blank" rel="noopener noreferrer" className="text-xs text-green-600 hover:underline flex items-center gap-1">
                        <ExternalLink size={12} /> Pay Link
                      </a>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="New Invoice" size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">Client *</label>
              <select {...register('client_id', { required: true })} className="input-base">
                <option value="">Select client</option>
                {clients.map(c => <option key={c.id} value={c.id}>{c.contact_name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Project</label>
              <select {...register('project_id')} className="input-base">
                <option value="">Select project</option>
                {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">Due Date</label>
              <input {...register('due_date')} type="date" className="input-base" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Tax Rate (%)</label>
              <input {...register('tax_rate')} type="number" step="0.01" className="input-base" placeholder="0" />
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium">Line Items</label>
              <button type="button" onClick={() => append({ description: '', quantity: 1, unit_price: 0, amount: 0 })} className="text-xs text-indigo-600 hover:underline">+ Add Item</button>
            </div>
            <div className="space-y-2">
              {fields.map((field, i) => (
                <div key={field.id} className="flex gap-2 items-start">
                  <input {...register(`line_items.${i}.description`)} className="input-base flex-1" placeholder="Description" />
                  <input {...register(`line_items.${i}.quantity`)} type="number" className="input-base w-20" placeholder="Qty" />
                  <input {...register(`line_items.${i}.unit_price`)} type="number" step="0.01" className="input-base w-24" placeholder="Price" />
                  {fields.length > 1 && (
                    <button type="button" onClick={() => remove(i)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg mt-0.5"><Trash2 size={14} /></button>
                  )}
                </div>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Notes</label>
            <textarea {...register('notes')} rows={2} className="input-base resize-none" placeholder="Payment terms, etc." />
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setShowCreate(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={createInvoice.isPending} className="btn-primary">
              {createInvoice.isPending ? <Loader2 size={15} className="animate-spin" /> : 'Create Invoice'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
