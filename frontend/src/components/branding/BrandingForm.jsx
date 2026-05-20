import { useForm } from 'react-hook-form'
import { Loader2, Upload } from 'lucide-react'

export default function BrandingForm({ agency, onSubmit, onLogoUpload, isLoading }) {
  const { register, handleSubmit } = useForm({ values: agency })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div>
        <label className="block text-sm font-medium mb-3">Agency Logo</label>
        <div className="flex items-center gap-4">
          {agency?.logo_url ? (
            <img src={agency.logo_url} alt="Logo" className="h-16 w-16 rounded-xl object-contain border border-gray-200 dark:border-gray-700 p-1 bg-white" />
          ) : (
            <div className="h-16 w-16 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-400 text-2xl font-bold">
              {agency?.name?.[0] || 'A'}
            </div>
          )}
          <label className="btn-secondary cursor-pointer text-xs">
            <Upload size={13} /> Upload Logo
            <input type="file" accept="image/*" className="hidden" onChange={e => e.target.files[0] && onLogoUpload(e.target.files[0])} />
          </label>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-3">Brand Colors</label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { label: 'Primary',   field: 'primary_color' },
            { label: 'Secondary', field: 'secondary_color' },
            { label: 'Accent',    field: 'accent_color' },
          ].map(({ label, field }) => (
            <div key={field}>
              <label className="block text-xs text-gray-500 mb-1.5">{label}</label>
              <div className="flex gap-2 items-center">
                <input {...register(field)} type="color" className="w-10 h-10 rounded-lg cursor-pointer border border-gray-200 dark:border-gray-700 p-0.5 flex-shrink-0" />
                <input {...register(field)} className="input-base font-mono text-xs" />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1.5">Custom Domain</label>
        <input {...register('custom_domain')} className="input-base" placeholder="portal.youragency.com" />
        <p className="text-xs text-gray-400 mt-1">Point your CNAME to our servers after saving.</p>
      </div>

      <button type="submit" disabled={isLoading} className="btn-primary">
        {isLoading ? <Loader2 size={15} className="animate-spin" /> : 'Save Branding'}
      </button>
    </form>
  )
}
