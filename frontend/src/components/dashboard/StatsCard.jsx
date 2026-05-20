export default function StatsCard({ icon: Icon, label, value, sub, color = 'indigo' }) {
  const colors = {
    indigo: 'bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600',
    purple: 'bg-purple-50 dark:bg-purple-950/30 text-purple-600',
    green:  'bg-green-50 dark:bg-green-950/30 text-green-600',
    amber:  'bg-amber-50 dark:bg-amber-950/30 text-amber-600',
    red:    'bg-red-50 dark:bg-red-950/30 text-red-600',
  }
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{value}</p>
          {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
        </div>
        {Icon && (
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${colors[color]}`}>
            <Icon size={20} />
          </div>
        )}
      </div>
    </div>
  )
}
