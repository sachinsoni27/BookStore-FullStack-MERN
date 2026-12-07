import { useState } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'
import getBaseUrl from '../../../utils/baseURL'

const emptyPasswords = {
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
}

const AdminSettings = () => {
    const [passwords, setPasswords] = useState(emptyPasswords)
    const [isSaving, setIsSaving] = useState(false)
    const [feedback, setFeedback] = useState(null)
    const navigate = useNavigate()

    const handleChange = (event) => {
        setPasswords((current) => ({ ...current, [event.target.name]: event.target.value }))
        if (feedback) setFeedback(null)
    }

    const handleSubmit = async (event) => {
        event.preventDefault()

        if (passwords.newPassword !== passwords.confirmPassword) {
            setFeedback({ type: 'error', message: 'New passwords do not match.' })
            return
        }

        setIsSaving(true)
        setFeedback(null)
        try {
            const token = localStorage.getItem('token')
            await axios.patch(
                `${getBaseUrl()}/api/auth/admin/password`,
                {
                    currentPassword: passwords.currentPassword,
                    newPassword: passwords.newPassword,
                },
                { headers: { Authorization: `Bearer ${token}` } }
            )

            setPasswords(emptyPasswords)
            setFeedback({ type: 'success', message: 'Password changed successfully.' })
        } catch (error) {
            if (error.response?.status === 401 && error.response?.data?.message === 'Current password is incorrect.') {
                setFeedback({ type: 'error', message: error.response.data.message })
            } else {
                setFeedback({
                    type: 'error',
                    message: error.response?.data?.message || 'Could not change password. Sign in again and retry.',
                })
                if (error.response?.status === 401 || error.response?.status === 403) {
                    localStorage.removeItem('token')
                    navigate('/admin', { replace: true })
                }
            }
        } finally {
            setIsSaving(false)
        }
    }

    return (
        <section className="max-w-2xl space-y-6">
            <header>
                <h1 className="text-2xl font-semibold text-slate-900">Admin settings</h1>
                <p className="mt-1 text-sm text-slate-600">Change the password used to sign in to the admin panel.</p>
            </header>

            <form onSubmit={handleSubmit} className="space-y-5 border-y border-slate-200 py-6">
                <div>
                    <label htmlFor="current-password" className="mb-1 block text-sm font-medium text-slate-700">Current password</label>
                    <input
                        id="current-password"
                        name="currentPassword"
                        type="password"
                        autoComplete="current-password"
                        value={passwords.currentPassword}
                        onChange={handleChange}
                        minLength={8}
                        maxLength={128}
                        required
                        className="h-10 w-full rounded border border-slate-300 px-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    />
                </div>
                <div>
                    <label htmlFor="new-password" className="mb-1 block text-sm font-medium text-slate-700">New password</label>
                    <input
                        id="new-password"
                        name="newPassword"
                        type="password"
                        autoComplete="new-password"
                        value={passwords.newPassword}
                        onChange={handleChange}
                        minLength={8}
                        maxLength={128}
                        required
                        className="h-10 w-full rounded border border-slate-300 px-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    />
                </div>
                <div>
                    <label htmlFor="confirm-password" className="mb-1 block text-sm font-medium text-slate-700">Confirm new password</label>
                    <input
                        id="confirm-password"
                        name="confirmPassword"
                        type="password"
                        autoComplete="new-password"
                        value={passwords.confirmPassword}
                        onChange={handleChange}
                        minLength={8}
                        maxLength={128}
                        required
                        className="h-10 w-full rounded border border-slate-300 px-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    />
                </div>
                {feedback && (
                    <p role={feedback.type === 'error' ? 'alert' : 'status'} className={`text-sm ${feedback.type === 'success' ? 'text-emerald-700' : 'text-rose-700'}`}>
                        {feedback.message}
                    </p>
                )}
                <button
                    type="submit"
                    disabled={isSaving}
                    className="rounded bg-purple-600 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {isSaving ? 'Updating password...' : 'Update password'}
                </button>
            </form>
        </section>
    )
}

export default AdminSettings