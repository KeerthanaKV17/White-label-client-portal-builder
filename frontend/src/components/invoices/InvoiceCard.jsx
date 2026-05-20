import { ExternalLink } from 'lucide-react'
import Badge from '../common/Badge'
import { formatDate, formatCurrency } from '../../utils/formatters'

export default function InvoiceCard({ invoice, clientName }) {
  return (
    <div className="card p-5 flex items-center justify-between flex-wrap gap-4">
      <div>
        <p className="font-mono font-semibold text-sm text-gray-900 dark:text-white">
          {invoice.invoice_number}
        </p>
        {clientName && <p className="text-xs text-gray-500 mt-0.5">{clientName}</p>}
        <p className="text-xs text-gray-400 mt-0.5">
          {invoice.due_date ? `Due ${formatDate(invoice.due_date)}` : 'No due date'}
          {invoice.paid_at && ` · Paid ${formatDate(invoice.paid_at)}`}
        </p>
      </div>
      <div className="flex items-center gap-4">
        <div className="text-right">
          <p className="text-lg font-bold text-gray-900 dark:text-white">
            {formatCurrency(invoice.total, invoice.currency)}
          </p>
          {invoice.notes && <p className="text-xs text-gray-400 truncate max-w-[160px]">{invoice.notes}</p>}
        </div>
        <Badge status={invoice.status} />
        {invoice.payment_url && invoice.status !== 'paid' && (
          <a
            href={invoice.payment_url}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary text-xs py-1.5"
          >
            <ExternalLink size={12} /> Pay Now
          </a>
        )}
      </div>
    </div>
  )
}
