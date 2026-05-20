import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { Plus, Send, Paperclip, CheckCircle2, XCircle, Clock, ChevronDown, ChevronUp, Loader2, Upload, FileText, Trash2 } from 'lucide-react'
import { useProject, useAddMilestone, useUpdateDeliverable, useUpdateProject } from '../../hooks/useProjects'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { chatService } from '../../services/chatService'
import { fileService } from '../../services/fileService'
import Modal from '../../components/common/Modal'
import Badge from '../../components/common/Badge'
import Avatar from '../../components/common/Avatar'
import Loader from '../../components/common/Loader'
import { formatDate, formatDateTime, formatCurrency, formatFileSize, fromNow } from '../../utils/formatters'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'

const TABS = ['Overview', 'Milestones', 'Chat', 'Files']

export default function ProjectDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const [tab, setTab] = useState('Overview')
  const [showMilestone, setShowMilestone] = useState(false)
  const [expandedMilestone, setExpandedMilestone] = useState(null)
  const qc = useQueryClient()

  const { data: project, isLoading } = useProject(id)
  const addMilestone = useAddMilestone()
  const updateDeliverable = useUpdateDeliverable()
  const { register: regMilestone, handleSubmit: handleMilestone, reset: resetMilestone } = useForm()

  const { data: messages = [] } = useQuery({
    queryKey: ['messages', id],
    queryFn: () => chatService.getMessages(id),
    refetchInterval: 5000,
  })

  const { data: filesData } = useQuery({
    queryKey: ['files', id],
    queryFn: () => fileService.list(id),
  })

  const sendMessage = useMutation({
    mutationFn: (content) => chatService.sendMessage(id, { content }),
    onSuccess: () => qc.invalidateQueries(['messages', id]),
  })

  const uploadFile = useMutation({
    mutationFn: (file) => {
      const fd = new FormData()
      fd.append('file', file)
      return fileService.upload(id, fd)
    },
    onSuccess: () => { qc.invalidateQueries(['files', id]); toast.success('File uploaded') },
  })

  const [msg, setMsg] = useState('')

  const handleSend = () => {
    if (!msg.trim()) return
    sendMessage.mutate(msg)
    setMsg('')
  }

  const onMilestoneSubmit = async (data) => {
    await addMilestone.mutateAsync({ projectId: id, data })
    resetMilestone()
    setShowMilestone(false)
  }

  if (isLoading) return <Loader size="lg" className="min-h-[400px]" />
  if (!project) return null

  const files = filesData?.items || filesData || []

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{project.name}</h1>
          {project.description && <p className="text-gray-500 text-sm mt-0.5">{project.description}</p>}
        </div>
        <Badge status={project.status} />
      </div>

      <div className="flex gap-1 border-b border-gray-100 dark:border-gray-800">
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)} className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${tab === t ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}>
            {t}
          </button>
        ))}
      </div>

      {tab === 'Overview' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="card p-4"><p className="text-xs text-gray-500 mb-1">Start Date</p><p className="font-medium">{formatDate(project.start_date)}</p></div>
          <div className="card p-4"><p className="text-xs text-gray-500 mb-1">End Date</p><p className="font-medium">{formatDate(project.end_date)}</p></div>
          <div className="card p-4"><p className="text-xs text-gray-500 mb-1">Budget</p><p className="font-medium">{project.budget ? formatCurrency(project.budget) : '—'}</p></div>
          <div className="card p-4 md:col-span-3">
            <p className="text-xs text-gray-500 mb-2">Progress</p>
            {(() => {
              const deliverables = project.milestones?.flatMap(m => m.deliverables) || []
              const approved = deliverables.filter(d => d.status === 'approved').length
              const total = deliverables.length || 1
              const pct = Math.round((approved / total) * 100)
              return (
                <>
                  <div className="flex justify-between text-sm mb-1.5"><span>{approved}/{total} deliverables approved</span><span className="font-medium">{pct}%</span></div>
                  <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-2"><div className="bg-indigo-600 h-2 rounded-full transition-all" style={{ width: `${pct}%` }} /></div>
                </>
              )
            })()}
          </div>
        </div>
      )}

      {tab === 'Milestones' && (
        <div className="space-y-3">
          <div className="flex justify-end">
            <button onClick={() => setShowMilestone(true)} className="btn-primary"><Plus size={16} />Add Milestone</button>
          </div>
          {project.milestones?.length === 0 && (
            <div className="text-center py-12 text-gray-400 text-sm">No milestones yet</div>
          )}
          {project.milestones?.map(ms => (
            <div key={ms.id} className="card overflow-hidden">
              <button onClick={() => setExpandedMilestone(expandedMilestone === ms.id ? null : ms.id)} className="w-full flex items-center justify-between p-4 text-left hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full ${ms.status === 'completed' ? 'bg-green-500' : ms.status === 'in_progress' ? 'bg-blue-500' : 'bg-gray-300'}`} />
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">{ms.title}</p>
                    {ms.due_date && <p className="text-xs text-gray-500">Due {formatDate(ms.due_date)}</p>}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge status={ms.status} />
                  {expandedMilestone === ms.id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </div>
              </button>
              {expandedMilestone === ms.id && (
                <div className="px-4 pb-4 space-y-2 border-t border-gray-100 dark:border-gray-800 pt-3">
                  {ms.deliverables?.map(d => (
                    <div key={d.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
                      <div>
                        <p className="text-sm font-medium">{d.title}</p>
                        {d.feedback && <p className="text-xs text-gray-500 mt-0.5">Feedback: {d.feedback}</p>}
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge status={d.status} />
                        {d.status === 'submitted' && user?.role !== 'client' && (
                          <div className="flex gap-1">
                            <button onClick={() => updateDeliverable.mutate({ id: d.id, data: { status: 'approved' } })} className="p-1 rounded-lg bg-green-100 hover:bg-green-200 text-green-600"><CheckCircle2 size={14} /></button>
                            <button onClick={() => updateDeliverable.mutate({ id: d.id, data: { status: 'rejected' } })} className="p-1 rounded-lg bg-red-100 hover:bg-red-200 text-red-600"><XCircle size={14} /></button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                  {ms.deliverables?.length === 0 && <p className="text-sm text-gray-400 text-center py-2">No deliverables</p>}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === 'Chat' && (
        <div className="card flex flex-col h-[500px]">
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map((m) => {
              const isMe = m.sender_id === user?.id
              return (
                <div key={m.id} className={`flex gap-3 ${isMe ? 'flex-row-reverse' : ''}`}>
                  <Avatar name={m.sender_name} size="sm" />
                  <div className={`max-w-[70%] ${isMe ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
                    <div className={`px-3.5 py-2.5 rounded-2xl text-sm ${isMe ? 'bg-indigo-600 text-white rounded-tr-sm' : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white rounded-tl-sm'}`}>
                      {m.content}
                    </div>
                    <span className="text-[11px] text-gray-400">{fromNow(m.created_at)}</span>
                  </div>
                </div>
              )
            })}
          </div>
          <div className="border-t border-gray-100 dark:border-gray-800 p-3 flex gap-2">
            <input value={msg} onChange={e => setMsg(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSend()} className="input-base flex-1" placeholder="Type a message..." />
            <button onClick={handleSend} disabled={!msg.trim() || sendMessage.isPending} className="btn-primary px-3">
              <Send size={15} />
            </button>
          </div>
        </div>
      )}

      {tab === 'Files' && (
        <div className="space-y-3">
          <div className="flex justify-end">
            <label className="btn-primary cursor-pointer">
              <Upload size={15} /> Upload File
              <input type="file" className="hidden" onChange={e => e.target.files[0] && uploadFile.mutate(e.target.files[0])} />
            </label>
          </div>
          {files.length === 0 ? (
            <div className="text-center py-12 text-gray-400 text-sm">No files uploaded</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {files.map(f => (
                <div key={f.id} className="card p-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/30 flex items-center justify-center flex-shrink-0">
                    <FileText size={18} className="text-indigo-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{f.original_filename}</p>
                    <p className="text-xs text-gray-500">{formatFileSize(f.file_size)} • {fromNow(f.created_at)}</p>
                  </div>
                  <a href={f.file_url} target="_blank" rel="noopener noreferrer" className="text-xs text-indigo-600 hover:underline">View</a>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <Modal isOpen={showMilestone} onClose={() => setShowMilestone(false)} title="Add Milestone">
        <form onSubmit={handleMilestone(onMilestoneSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">Title *</label>
            <input {...regMilestone('title', { required: true })} className="input-base" placeholder="Design Phase" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Description</label>
            <textarea {...regMilestone('description')} rows={2} className="input-base resize-none" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Due Date</label>
            <input {...regMilestone('due_date')} type="date" className="input-base" />
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setShowMilestone(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={addMilestone.isPending} className="btn-primary">
              {addMilestone.isPending ? <Loader2 size={15} className="animate-spin" /> : 'Add Milestone'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
