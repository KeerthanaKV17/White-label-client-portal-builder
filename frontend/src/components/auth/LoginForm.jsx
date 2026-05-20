import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Eye, EyeOff, Loader2 } from 'lucide-react'

export default function LoginForm({ onSubmit, isLoading }) {
  const [showPass, setShowPass] = useState(false)
  const { register, handleSubmit, formState: { errors } } = useForm()

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Email</label>
        <input
          {...register('email', { required: 'Email is required' })}
          type="email"
          className="input-base"
          placeholder="you@example.com"
        />
        {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Password</label>
        <div className="relative">
          <input
            {...register('password', { required: 'Password is required' })}
            type={showPass ? 'text' : 'password'}
            className="input-base pr-10"
            placeholder="••••••••"
          />
          <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
            {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
        {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
      </div>
      <button type="submit" disabled={isLoading} className="btn-primary w-full py-2.5">
        {isLoading ? <Loader2 size={16} className="animate-spin" /> : 'Sign in'}
      </button>
    </form>
  )
}
