import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { FolderKanban, Receipt, CheckCircle2, Clock, ArrowRight } from 'lucide-react'
import { projectService } from '../../services/projectService'
import { invoiceService } from '../../services/invoiceService'
import { formatDate, formatCurrency } from '../../utils/formatters'
import Badge from '../../components/common/Badge'
import Loader from '../../components/common/Loader'
import { useAuth } from '../../context/AuthContext'

export default function ClientDashboard() {
  const { user } = useAuth()
  const { data: projects = [], isLoading: projLoading } = useQuery({ queryKey: ['projects'], queryFn: projectService.list })
  const { data: invoicesData, isLoading: invLoading } = useQuery({ queryKey: ['invoices'], queryFn: invoiceService.list })

  const invoices = invoicesData?.items || invoicesData || []
  const activeProjects = (Array.isArray(projects) ? projects : projects?.items || []).filter(p => p.status === 'active')
  const pendingInvoices = invoices.filter(i => i.status === 'sent')

  if (projLoading || invLoading) return <Loader size="lg" className="min-h-[400px]" />

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Welcome back, {user?.full_name?.split(' ')[0]}!</h1>
        <p className="text-gray-500 text-sm mt-0.5">Here's an overview of your work</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card p-5 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/30 flex items-center justify-center">
            <FolderKanban size={20} className="text-indigo-600" />
          </div>
          <div>
            <p className="text-xs text-gray-500">Active Projects</p>
            <p className="text-2xl font-bold">{activeProjects.length}</p>
          </div>
        </div>
        <div className="card p-5 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-yellow-50 dark:bg-yellow-950/30 flex items-center justify-center">
            <Receipt size={20} className="text-yellow-600" />
          </div>
          <div>
            <p className="text-xs text-gray-500">Pending Invoices</p>
            <p className="text-2xl font-bold">{pendingInvoices.length}</p>
          </div>
        </div>
        <div className="card p-5 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-green-50 dark:bg-green-950/30 flex items-center justify-center">
            <CheckCircle2 size={20} className="text-green-600" />
          </div>
          <div>
            <p className="text-xs text-gray-500">Total Paid</p>
            <p className="text-2xl font-bold">{formatCurrency(invoices.filter(i => i.status === 'paid').reduce((s, i) => s + Number(i.total), 0))}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900 dark:text-white">Recent Projects</h2>
            <Link to="/portal/projects" className="text-xs text-indigo-600 hover:underline flex items-center gap-1">View all <ArrowRight size={12} /></Link>
          </div>
          <div className="space-y-3">
            {activeProjects.slice(0, 3).map(p => (
              <Link key={p.id} to={`/portal/projects/${p.id}`} className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors group">
                <div>
                  <p className="text-sm font-medium group-hover:text-indigo-600 transition-colors">{p.name}</p>
                  {p.end_date && <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5"><Clock size={10} /> Due {formatDate(p.end_date)}</p>}
                </div>
                <Badge status={p.status} />
              </Link>
            ))}
            {activeProjects.length === 0 && <p className="text-sm text-gray-400 text-center py-4">No active projects</p>}
          </div>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900 dark:text-white">Pending Invoices</h2>
            <Link to="/portal/invoices" className="text-xs text-indigo-600 hover:underline flex items-center gap-1">View all <ArrowRight size={12} /></Link>
          </div>
          <div className="space-y-3">
            {pendingInvoices.slice(0, 3).map(inv => (
              <div key={inv.id} className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-gray-800">
                <div>
                  <p className="text-sm font-mono font-medium">{inv.invoice_number}</p>
                  {inv.due_date && <p className="text-xs text-gray-500 mt-0.5">Due {formatDate(inv.due_date)}</p>}
                </div>
                <div className="text-right">
                  <p className="font-semibold text-sm">{formatCurrency(inv.total, inv.currency)}</p>
                  {inv.payment_url && (
                    <a href={inv.payment_url} target="_blank" rel="noopener noreferrer" className="text-xs text-indigo-600 hover:underline">Pay Now</a>
                  )}
                </div>
              </div>
            ))}
            {pendingInvoices.length === 0 && <p className="text-sm text-gray-400 text-center py-4">No pending invoices</p>}
          </div>
        </div>
      </div>
    </div>
  )
}
