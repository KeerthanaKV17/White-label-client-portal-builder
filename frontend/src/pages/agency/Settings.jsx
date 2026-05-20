import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { agencyService } from '../../services/agencyService'
import { Upload, Loader2, Palette, Globe, Building2 } from 'lucide-react'
import toast from 'react-hot-toast'
import Loader from '../../components/common/Loader'

export default function Settings() {
  const [tab, setTab] = useState('General')
  const qc = useQueryClient()

  const { data: agency, isLoading } = useQuery({ queryKey: ['agency'], queryFn: agencyService.get })

  const { register, handleSubmit } = useForm({ values: agency })

  const updateAgency = useMutation({
    mutationFn: agencyService.update,
    onSuccess: () => { qc.invalidateQueries(['agency']); toast.success('Settings saved') },
  })

  const updateBranding = useMutation({
    mutationFn: agencyService.updateBranding,
    onSuccess: () => { qc.invalidateQueries(['agency']); toast.success('Branding updated') },
  })

  const uploadLogo = useMutation({
    mutationFn: (file) => {
      const fd = new FormData()
      fd.append('file', file)
      return agencyService.uploadLogo(fd)
    },
    onSuccess: () => { qc.invalidateQueries(['agency']); toast.success('Logo updated') },
  })

  if (isLoading) return <Loader size="lg" className="min-h-[400px]" />

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Settings</h1>
        <p className="text-gray-500 text-sm mt-0.5">Manage your agency profile and branding</p>
      </div>

      <div className="flex gap-1 border-b border-gray-100 dark:border-gray-800">
        {['General', 'Branding', 'Domain'].map(t => (
          <button key={t} onClick={() => setTab(t)} className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${tab === t ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}>
            {t}
          </button>
        ))}
      </div>

      {tab === 'General' && (
        <div className="card p-6 max-w-xl">
          <form onSubmit={handleSubmit(data => updateAgency.mutate(data))} className="space-y-4">
            <div className="flex items-center gap-4 pb-4 border-b border-gray-100 dark:border-gray-800">
              {agency?.logo_url ? (
                <img src={agency.logo_url} alt="Logo" className="h-14 w-14 rounded-xl object-contain border border-gray-200 dark:border-gray-700 p-1" />
              ) : (
                <div className="h-14 w-14 rounded-xl bg-indigo-100 dark:bg-indigo-950/30 flex items-center justify-center">
                  <Building2 size={24} className="text-indigo-600" />
                </div>
              )}
              <label className="btn-secondary cursor-pointer text-xs">
                <Upload size={13} /> Upload Logo
                <input type="file" accept="image/*" className="hidden" onChange={e => e.target.files[0] && uploadLogo.mutate(e.target.files[0])} />
              </label>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Agency Name</label>
              <input {...register('name')} className="input-base" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Description</label>
              <textarea {...register('description')} rows={3} className="input-base resize-none" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Website</label>
              <input {...register('website')} className="input-base" placeholder="https://youragency.com" />
            </div>
            <button type="submit" disabled={updateAgency.isPending} className="btn-primary">
              {updateAgency.isPending ? <Loader2 size={15} className="animate-spin" /> : 'Save Changes'}
            </button>
          </form>
        </div>
      )}

      {tab === 'Branding' && (
        <div className="card p-6 max-w-xl">
          <form onSubmit={handleSubmit(data => updateBranding.mutate(data))} className="space-y-4">
            <p className="text-sm text-gray-500 flex items-center gap-2"><Palette size={14} />Customize your portal colors</p>
            <div className="grid grid-cols-3 gap-4">
              {[
                { label: 'Primary Color', field: 'primary_color' },
                { label: 'Secondary Color', field: 'secondary_color' },
                { label: 'Accent Color', field: 'accent_color' },
              ].map(({ label, field }) => (
                <div key={field}>
                  <label className="block text-sm font-medium mb-1.5">{label}</label>
                  <div className="flex gap-2">
                    <input {...register(field)} type="color" className="w-10 h-10 rounded-lg cursor-pointer border border-gray-200 dark:border-gray-700 p-0.5" />
                    <input {...register(field)} className="input-base flex-1 font-mono text-xs" />
                  </div>
                </div>
              ))}
            </div>
            <button type="submit" disabled={updateBranding.isPending} className="btn-primary">
              {updateBranding.isPending ? <Loader2 size={15} className="animate-spin" /> : 'Save Branding'}
            </button>
          </form>
        </div>
      )}

      {tab === 'Domain' && (
        <div className="card p-6 max-w-xl">
          <form onSubmit={handleSubmit(data => updateAgency.mutate(data))} className="space-y-4">
            <p className="text-sm text-gray-500 flex items-center gap-2"><Globe size={14} />Set a custom domain for your portal</p>
            <div>
              <label className="block text-sm font-medium mb-1.5">Custom Domain</label>
              <input {...register('custom_domain')} className="input-base" placeholder="portal.youragency.com" />
              <p className="text-xs text-gray-400 mt-1.5">Point your CNAME to our servers after saving</p>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Agency Slug</label>
              <div className="flex items-center">
                <span className="px-3 py-2.5 bg-gray-100 dark:bg-gray-800 text-gray-500 text-sm rounded-l-xl border border-r-0 border-gray-200 dark:border-gray-700">portal.app/</span>
                <input value={agency?.slug || ''} readOnly className="input-base rounded-l-none flex-1 bg-gray-50 cursor-not-allowed" />
              </div>
            </div>
            <button type="submit" disabled={updateAgency.isPending} className="btn-primary">
              {updateAgency.isPending ? <Loader2 size={15} className="animate-spin" /> : 'Save Domain'}
            </button>
          </form>
        </div>
      )}
    </div>
  )
}
