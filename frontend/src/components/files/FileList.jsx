import { FileText, Trash2, ExternalLink } from 'lucide-react'
import { formatFileSize, fromNow } from '../../utils/formatters'

export default function FileList({ files = [], onDelete, canDelete }) {
  if (files.length === 0) {
    return <p className="text-sm text-gray-400 text-center py-8">No files uploaded yet</p>
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
      {files.map(f => (
        <div key={f.id} className="card p-4 flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/30 flex items-center justify-center flex-shrink-0">
            <FileText size={18} className="text-indigo-600" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{f.original_filename}</p>
            <p className="text-xs text-gray-500">{formatFileSize(f.file_size)} · {fromNow(f.created_at)}</p>
          </div>
          <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
            <a href={f.file_url} target="_blank" rel="noopener noreferrer" className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500" title="Open">
              <ExternalLink size={14} />
            </a>
            {canDelete && onDelete && (
              <button onClick={() => onDelete(f.id)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 text-red-500" title="Delete">
                <Trash2 size={14} />
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
