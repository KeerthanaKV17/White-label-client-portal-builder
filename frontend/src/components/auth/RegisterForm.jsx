import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Eye, EyeOff, Loader2 } from 'lucide-react'

export default function RegisterForm({ onSubmit, isLoading }) {
  const [showPass, setShowPass] = useState(false)
  const { register, handleSubmit, watch, formState: { errors } } = useForm()

  const agencyName = watch('agency_name', '')
  const suggestedSlug = agencyName.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-1.5">Full Name</label>
        <input {...register('full_name', { required: true })} className="input-base" placeholder="Jane Smith" />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1.5">Agency Name</label>
        <input {...register('agency_name', { required: true })} className="input-base" placeholder="Acme Agency" />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1.5">
          Agency Slug
          <span className="text-gray-400 font-normal ml-1 text-xs">(used in your portal URL)</span>
        </label>
        <input
          {...register('agency_slug')}
          className="input-base"
          placeholder={suggestedSlug || 'acme-agency'}
          defaultValue={suggestedSlug}
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1.5">Email</label>
        <input {...register('email', { required: true })} type="email" className="input-base" placeholder="you@example.com" />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1.5">Password</label>
        <div className="relative">
          <input
            {...register('password', { required: true, minLength: 8 })}
            type={showPass ? 'text' : 'password'}
            className="input-base pr-10"
            placeholder="Min 8 characters"
          />
          <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
            {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
        {errors.password?.type === 'minLength' && <p className="text-red-500 text-xs mt-1">Min 8 characters</p>}
      </div>
      <button type="submit" disabled={isLoading} className="btn-primary w-full py-2.5">
        {isLoading ? <Loader2 size={16} className="animate-spin" /> : 'Create Agency'}
      </button>
    </form>
  )
}
