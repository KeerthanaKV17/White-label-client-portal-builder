import { useRef, useState } from 'react'
import { Upload, Loader2 } from 'lucide-react'

export default function FileUploader({ onUpload, isLoading }) {
  const inputRef = useRef(null)
  const [dragging, setDragging] = useState(false)

  const handleFile = (file) => {
    if (!file) return
    onUpload(file)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    handleFile(e.dataTransfer.files[0])
  }

  return (
    <div
      onDragOver={e => { e.preventDefault(); setDragging(true) }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
        dragging
          ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/20'
          : 'border-gray-200 dark:border-gray-700 hover:border-indigo-400 hover:bg-gray-50 dark:hover:bg-gray-800/50'
      }`}
    >
      <input ref={inputRef} type="file" className="hidden" onChange={e => handleFile(e.target.files[0])} />
      {isLoading ? (
        <Loader2 size={24} className="mx-auto animate-spin text-indigo-600" />
      ) : (
        <Upload size={24} className="mx-auto text-gray-400 mb-2" />
      )}
      <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
        {isLoading ? 'Uploading…' : 'Drop a file here or click to browse'}
      </p>
      <p className="text-xs text-gray-400 mt-1">Any file type supported</p>
    </div>
  )
}
