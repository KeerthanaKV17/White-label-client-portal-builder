import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { Eye, EyeOff, Building2, Loader2 } from 'lucide-react'
import { authService } from '../../services/authService'
import toast from 'react-hot-toast'

export default function Register() {
  const [showPass, setShowPass] = useState(false)
  const navigate = useNavigate()
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm()

  const agencyName = watch('agency_name', '')
  const suggestedSlug = agencyName.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')

  const onSubmit = async (data) => {
    try {
      await authService.registerAgency({ ...data, agency_slug: data.agency_slug || suggestedSlug })
      toast.success('Agency registered! Please log in.')
      navigate('/login')
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Registration failed')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-indigo-50/30 dark:from-gray-950 dark:to-indigo-950/20 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-indigo-600 mb-4">
            <Building2 size={28} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Create your agency</h1>
          <p className="text-gray-500 mt-1">Start building client portals today</p>
        </div>

        <div className="card p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Full Name</label>
              <input {...register('full_name', { required: true })} className="input-base" placeholder="John Smith" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Agency Name</label>
              <input {...register('agency_name', { required: true })} className="input-base" placeholder="Acme Agency" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Agency Slug
                <span className="text-gray-400 font-normal ml-1">(URL-friendly name)</span>
              </label>
              <input {...register('agency_slug')} className="input-base" placeholder={suggestedSlug || 'acme-agency'} defaultValue={suggestedSlug} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Email</label>
              <input {...register('email', { required: true })} type="email" className="input-base" placeholder="you@example.com" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Password</label>
              <div className="relative">
                <input {...register('password', { required: true, minLength: 8 })} type={showPass ? 'text' : 'password'} className="input-base pr-10" placeholder="Min 8 characters" />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={isSubmitting} className="btn-primary w-full py-2.5 mt-2">
              {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : 'Create Agency'}
            </button>
          </form>
          <p className="text-center text-sm text-gray-500 mt-5">
            Already have an account?{' '}
            <Link to="/login" className="text-indigo-600 font-medium hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
