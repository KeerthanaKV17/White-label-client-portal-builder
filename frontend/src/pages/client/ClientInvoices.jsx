import { Receipt, ExternalLink } from 'lucide-react'
import { useInvoices } from '../../hooks/useInvoices'
import Badge from '../../components/common/Badge'
import EmptyState from '../../components/common/EmptyState'
import Loader from '../../components/common/Loader'
import { formatDate, formatCurrency } from '../../utils/formatters'

export default function ClientInvoices() {
  const { data, isLoading } = useInvoices()
  const invoices = Array.isArray(data) ? data : data?.items || []

  if (isLoading) return <Loader size="lg" className="min-h-[400px]" />

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Invoices</h1>
        <p className="text-sm text-gray-500 mt-0.5">{invoices.length} invoice{invoices.length !== 1 ? 's' : ''}</p>
      </div>

      {invoices.length === 0 ? (
        <EmptyState icon={Receipt} title="No invoices yet" description="Invoices from your agency will appear here" />
      ) : (
        <div className="space-y-3">
          {invoices.map(inv => (
            <div key={inv.id} className="card p-5 flex items-center justify-between flex-wrap gap-4">
              <div>
                <p className="font-mono font-semibold text-sm">{inv.invoice_number}</p>
                <p className="text-xs text-gray-500 mt-0.5">
                  {inv.due_date ? `Due ${formatDate(inv.due_date)}` : 'No due date'}
                  {inv.paid_at && ` · Paid ${formatDate(inv.paid_at)}`}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-lg font-bold">{formatCurrency(inv.total, inv.currency)}</p>
                  {inv.notes && <p className="text-xs text-gray-500">{inv.notes}</p>}
                </div>
                <Badge status={inv.status} />
                {inv.payment_url && inv.status !== 'paid' && (
                  <a href={inv.payment_url} target="_blank" rel="noopener noreferrer" className="btn-primary text-xs py-2">
                    <ExternalLink size={13} /> Pay Now
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
