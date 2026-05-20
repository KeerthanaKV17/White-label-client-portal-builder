import { useQuery } from '@tanstack/react-query'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'
import { Users, FolderKanban, DollarSign, TrendingUp, ArrowUpRight } from 'lucide-react'
import api from '../../services/api'
import { formatCurrency } from '../../utils/formatters'
import Loader from '../../components/common/Loader'

const COLORS = ['#6366f1', '#8b5cf6', '#f59e0b', '#10b981', '#ef4444']

function StatCard({ icon: Icon, label, value, sub, color = 'indigo' }) {
  const colors = { indigo: 'bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600', purple: 'bg-purple-50 dark:bg-purple-950/30 text-purple-600', green: 'bg-green-50 dark:bg-green-950/30 text-green-600', amber: 'bg-amber-50 dark:bg-amber-950/30 text-amber-600' }
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{value}</p>
          {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
        </div>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${colors[color]}`}>
          <Icon size={20} />
        </div>
      </div>
    </div>
  )
}

export default function AgencyDashboard() {
  const { data, isLoading } = useQuery({ queryKey: ['analytics'], queryFn: () => api.get('/analytics').then(r => r.data) })

  if (isLoading) return <Loader size="lg" className="min-h-[400px]" />

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">Overview of your agency performance</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard icon={Users} label="Total Clients" value={data?.total_clients || 0} color="indigo" />
        <StatCard icon={FolderKanban} label="Active Projects" value={data?.active_projects || 0} sub={`${data?.total_projects || 0} total`} color="purple" />
        <StatCard icon={DollarSign} label="Total Revenue" value={formatCurrency(data?.total_revenue)} color="green" />
        <StatCard icon={TrendingUp} label="Pending Revenue" value={formatCurrency(data?.pending_revenue)} color="amber" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="card p-5 xl:col-span-2">
          <h2 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">Revenue (Last 6 Months)</h2>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={data?.monthly_revenue || []}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-gray-100 dark:stroke-gray-800" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} className="text-gray-500" />
              <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `$${(v/1000).toFixed(0)}k`} />
              <Tooltip formatter={(v) => formatCurrency(v)} />
              <Bar dataKey="revenue" fill="#6366f1" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-5">
          <h2 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">Projects by Status</h2>
          {data?.project_by_status?.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie data={data.project_by_status} dataKey="count" nameKey="status" cx="50%" cy="50%" outerRadius={80}>
                  {data.project_by_status.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Legend formatter={(v) => v.replace(/_/g, ' ')} />
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-60 flex items-center justify-center text-gray-400 text-sm">No project data</div>
          )}
        </div>
      </div>
    </div>
  )
}
