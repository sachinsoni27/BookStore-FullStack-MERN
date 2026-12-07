import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FaGoogle } from 'react-icons/fa'
import { useForm } from 'react-hook-form'
import { useAuth } from '../context/AuthContext'

const signInMessages = {
  'auth/invalid-credential': 'That email and password combination was not recognized.',
  'auth/user-not-found': 'That email and password combination was not recognized.',
  'auth/wrong-password': 'That email and password combination was not recognized.',
  'auth/too-many-requests': 'Too many attempts. Wait a moment, then try again.',
  'auth/network-request-failed': 'Unable to reach the sign-in service. Check your connection.',
  'auth/configuration-not-found': 'Email sign-in is not configured. Please contact the store.',
}

const Login = () => {
  const [message, setMessage] = useState('')
  const [isGoogleLoading, setIsGoogleLoading] = useState(false)
  const { loginUser, signInWithGoogle } = useAuth()
  const navigate = useNavigate()
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm()

  const onSubmit = async ({ email, password }) => {
    setMessage('')

    try {
      await loginUser(email, password)
      navigate('/', { replace: true })
    } catch (error) {
      console.error('Customer sign-in failed', error)
      setMessage(signInMessages[error.code] || 'Unable to sign in. Check your details and try again.')
    }
  }

  const handleGoogleSignIn = async () => {
    setMessage('')
    setIsGoogleLoading(true)

    try {
      await signInWithGoogle()
      navigate('/', { replace: true })
    } catch (error) {
      console.error('Google sign-in failed', error)
      setMessage(signInMessages[error.code] || 'Google sign-in failed. Please try again.')
    } finally {
      setIsGoogleLoading(false)
    }
  }

  const isBusy = isSubmitting || isGoogleLoading

  return (
    <main className="flex min-h-[calc(100vh-5rem)] items-center justify-center bg-slate-50/70 px-4 py-10 sm:px-6">
      <section className="w-full max-w-md rounded-2xl bg-white px-6 py-8 shadow-lg sm:px-8">
        <div className="mb-7">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Welcome back</h1>
          <p className="mt-2 text-sm text-slate-600">Sign in to continue to The Bookstore.</p>
        </div>

        <form className="space-y-5" onSubmit={handleSubmit(onSubmit)} noValidate>
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-800" htmlFor="email">
              Email address
            </label>
            <input
              {...register('email', {
                required: 'Enter your email address.',
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: 'Enter a valid email address.',
                },
              })}
              autoComplete="email"
              className="block w-full rounded-lg border border-slate-300 px-3.5 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
              id="email"
              type="email"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'email-error' : undefined}
              placeholder="you@example.com"
            />
            {errors.email && (
              <p className="mt-1.5 text-sm text-red-700" id="email-error">
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-800" htmlFor="password">
              Password
            </label>
            <input
              {...register('password', { required: 'Enter your password.' })}
              autoComplete="current-password"
              className="block w-full rounded-lg border border-slate-300 px-3.5 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
              id="password"
              type="password"
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? 'password-error' : undefined}
              placeholder="Enter your password"
            />
            {errors.password && (
              <p className="mt-1.5 text-sm text-red-700" id="password-error">
                {errors.password.message}
              </p>
            )}
          </div>

          {message && (
            <p className="rounded-lg bg-red-50 px-3.5 py-3 text-sm text-red-800" role="alert">
              {message}
            </p>
          )}

          <button
            className="w-full rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={isBusy}
            type="submit"
          >
            {isSubmitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3" aria-hidden="true">
          <span className="h-px flex-1 bg-slate-200" />
          <span className="text-xs font-medium text-slate-500">or</span>
          <span className="h-px flex-1 bg-slate-200" />
        </div>

        <button
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-slate-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isBusy}
          onClick={handleGoogleSignIn}
          type="button"
        >
          <FaGoogle aria-hidden="true" />
          {isGoogleLoading ? 'Connecting to Google...' : 'Continue with Google'}
        </button>

        <p className="mt-6 text-center text-sm text-slate-600">
          New to The Bookstore?{' '}
          <Link className="font-semibold text-blue-700 underline-offset-4 hover:underline" to="/register">
            Create an account
          </Link>
        </p>
        <p className="mt-3 text-center text-sm text-slate-600">
          Store administrator?{' '}
          <Link className="font-semibold text-blue-700 underline-offset-4 hover:underline" to="/admin">
            Admin sign in
          </Link>
        </p>
        <p className="mt-7 text-center text-xs text-slate-500">
          &copy; {new Date().getFullYear()} The Bookstore
        </p>
      </section>
    </main>
  )
}

export default Login
