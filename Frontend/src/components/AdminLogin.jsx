import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import axios from 'axios'
import getBaseUrl from '../utils/baseURL'

const AdminLogin = () => {
  const [message, setMessage] = useState('')
  const navigate = useNavigate()
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm()

  const onSubmit = async ({ username, password }) => {
    setMessage('')

    try {
      const response = await axios.post(`${getBaseUrl()}/api/auth/admin`, {
        username,
        password,
      })
      const token = response.data?.token

      if (!token) {
        throw new Error('The server did not return an administrator token.')
      }

      localStorage.setItem('token', token)
      navigate('/dashboard', { replace: true })
    } catch (error) {
      console.error('Administrator sign-in failed', error)

      if (error.response?.status === 401) {
        setMessage('The administrator username or password is incorrect.')
      } else if (!error.response) {
        setMessage('Unable to reach the sign-in service. Check the server and try again.')
      } else {
        setMessage('Administrator sign-in failed. Please try again.')
      }
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10 sm:px-6">
      <section className="w-full max-w-md rounded-2xl bg-white px-6 py-8 shadow-lg sm:px-8">
        <div className="mb-7 text-center">
          <img
            alt="The Bookstore"
            className="mx-auto mb-5 h-12 w-12 object-contain"
            src="/logoicon.png"
          />
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Administrator sign in
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Sign in with your store administrator account.
          </p>
        </div>

        <form className="space-y-5" onSubmit={handleSubmit(onSubmit)} noValidate>
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-800" htmlFor="username">
              Username or email
            </label>
            <input
              {...register('username', { required: 'Enter your administrator username.' })}
              autoComplete="username"
              className="block w-full rounded-lg border border-slate-300 px-3.5 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
              id="username"
              type="text"
              aria-invalid={Boolean(errors.username)}
              aria-describedby={errors.username ? 'username-error' : undefined}
              placeholder="Administrator username"
            />
            {errors.username && (
              <p className="mt-1.5 text-sm text-red-700" id="username-error">
                {errors.username.message}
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
            disabled={isSubmitting}
            type="submit"
          >
            {isSubmitting ? 'Signing in...' : 'Sign in to dashboard'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Shopping for books?{' '}
          <Link className="font-semibold text-blue-700 underline-offset-4 hover:underline" to="/login">
            Customer sign in
          </Link>
        </p>
        <p className="mt-7 text-center text-xs text-slate-500">
          &copy; {new Date().getFullYear()} The Bookstore
        </p>
      </section>
    </main>
  )
}

export default AdminLogin
