import { useForm, useFieldArray } from 'react-hook-form'
import { Trash2, Loader2 } from 'lucide-react'

export default function InvoiceForm({ onSubmit, onCancel, clients = [], projects = [], isLoading }) {
  const { register, handleSubmit, control } = useForm({
    defaultValues: { line_items: [{ description: '', quantity: 1, unit_price: 0 }] }
  })
  const { fields, append, remove } = useFieldArray({ control, name: 'line_items' })

  const handleFormSubmit = (data) => {
    const items = data.line_items.map(i => ({
      ...i,
      quantity: Number(i.quantity),
      unit_price: Number(i.unit_price),
      amount: Number(i.quantity) * Number(i.unit_price),
    }))
    onSubmit({ ...data, line_items: items })
  }

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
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
            <option value="">No project</option>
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
          <button
            type="button"
            onClick={() => append({ description: '', quantity: 1, unit_price: 0 })}
            className="text-xs text-indigo-600 hover:underline"
          >
            + Add Item
          </button>
        </div>
        <div className="space-y-2">
          {fields.map((field, i) => (
            <div key={field.id} className="flex gap-2 items-start">
              <input {...register(`line_items.${i}.description`)} className="input-base flex-1" placeholder="Description" />
              <input {...register(`line_items.${i}.quantity`)} type="number" min="1" className="input-base w-20" placeholder="Qty" />
              <input {...register(`line_items.${i}.unit_price`)} type="number" step="0.01" className="input-base w-28" placeholder="Unit price" />
              {fields.length > 1 && (
                <button type="button" onClick={() => remove(i)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg mt-0.5">
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium mb-1.5">Notes</label>
        <textarea {...register('notes')} rows={2} className="input-base resize-none" placeholder="Payment terms, bank details…" />
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel} className="btn-secondary">Cancel</button>
        <button type="submit" disabled={isLoading} className="btn-primary">
          {isLoading ? <Loader2 size={15} className="animate-spin" /> : 'Create Invoice'}
        </button>
      </div>
    </form>
  )
}
