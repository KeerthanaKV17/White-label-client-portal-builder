export default function Avatar({ src, name, size = 'md' }) {
  const sizes = { sm: 'w-7 h-7 text-xs', md: 'w-9 h-9 text-sm', lg: 'w-12 h-12 text-base', xl: 'w-16 h-16 text-xl' }
  const initials = name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || '?'
  const colors = ['bg-indigo-500', 'bg-purple-500', 'bg-blue-500', 'bg-green-500', 'bg-orange-500']
  const color = colors[initials.charCodeAt(0) % colors.length]

  if (src) return <img src={src} alt={name} className={`${sizes[size]} rounded-full object-cover ring-2 ring-white dark:ring-gray-800`} />
  return (
    <div className={`${sizes[size]} ${color} rounded-full flex items-center justify-center text-white font-medium ring-2 ring-white dark:ring-gray-800`}>
      {initials}
    </div>
  )
}

