import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { sendPasswordResetEmail } from 'firebase/auth'
import axios from 'axios'
import { auth } from '../../../firebase/firebase.config'
import getBaseUrl from '../../../utils/baseURL'
import { useNavigate } from 'react-router-dom'

const resetEmailErrorMessage = (error) => {
    if (error.code === 'auth/too-many-requests') {
        return 'Too many email requests. Wait a little while, then try again.'
    }
    if (error.code === 'auth/network-request-failed') {
        return 'The account was created, but Firebase could not send the email. Check the connection and retry.'
    }
    if (error.code === 'auth/operation-not-allowed') {
        return 'The account was created, but password reset email is disabled in Firebase Authentication.'
    }
    if (error.code === 'auth/user-not-found') {
        return 'The account was created, but this browser is connected to a different Firebase project.'
    }
    return 'The account was created, but the password setup email could not be sent. You can retry below.'
}

const CreateCustomer = () => {
    const [createdUser, setCreatedUser] = useState(null)
    const [notice, setNotice] = useState(null)
    const [isSendingReset, setIsSendingReset] = useState(false)
    const navigate = useNavigate()
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting },
    } = useForm()

    const sendSetupEmail = async (email) => {
        setIsSendingReset(true)

        try {
            await sendPasswordResetEmail(auth, email)
            setNotice({
                type: 'success',
                message: `Account created. A password setup email was sent to ${email}.`,
            })
        } catch (error) {
            console.error('Failed to send customer password setup email', error)
            setNotice({ type: 'error', message: resetEmailErrorMessage(error) })
        } finally {
            setIsSendingReset(false)
        }
    }

    const onSubmit = async ({ displayName, email }) => {
        setNotice(null)
        setCreatedUser(null)
        const token = localStorage.getItem('token')

        if (!token) {
            navigate('/admin', { replace: true })
            return
        }

        const normalizedEmail = email.trim().toLowerCase()

        try {
            const response = await axios.post(
                `${getBaseUrl()}/api/admin/users`,
                {
                    displayName: displayName.trim(),
                    email: normalizedEmail,
                },
                { headers: { Authorization: `Bearer ${token}` } }
            )

            const user = response.data?.user
            if (!user?.email) {
                throw new Error('The server did not return the created customer account.')
            }

            setCreatedUser(user)
            reset()
            await sendSetupEmail(user.email)
        } catch (error) {
            if (error.response?.status === 401 || error.response?.status === 403) {
                localStorage.removeItem('token')
                navigate('/admin', { replace: true })
                return
            }

            console.error('Failed to create customer account', error)
            setNotice({
                type: 'error',
                message: error.response?.data?.message
                    || error.message
                    || 'Unable to create the customer account. Please try again.',
            })
        }
    }

    return (
        <section className="max-w-2xl space-y-6">
            <header>
                <h1 className="text-2xl font-semibold text-slate-900">Create customer account</h1>
                <p className="mt-1 max-w-prose text-sm leading-6 text-slate-600">
                    Add a customer to Firebase. They will receive an email to set their password before signing in.
                </p>
            </header>

            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5 border-y border-slate-200 py-6">
                <div>
                    <label htmlFor="display-name" className="mb-1.5 block text-sm font-medium text-slate-800">
                        Customer name
                    </label>
                    <input
                        {...register('displayName', {
                            required: 'Enter the customer name.',
                            maxLength: { value: 100, message: 'Name must be 100 characters or fewer.' },
                        })}
                        id="display-name"
                        type="text"
                        autoComplete="name"
                        maxLength={100}
                        disabled={isSubmitting}
                        aria-invalid={Boolean(errors.displayName)}
                        aria-describedby={errors.displayName ? 'display-name-error' : undefined}
                        className="h-11 w-full rounded-lg border border-slate-300 px-3 text-sm text-slate-900 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100"
                    />
                    {errors.displayName && (
                        <p id="display-name-error" className="mt-1.5 text-sm text-rose-700">
                            {errors.displayName.message}
                        </p>
                    )}
                </div>

                <div>
                    <label htmlFor="customer-email" className="mb-1.5 block text-sm font-medium text-slate-800">
                        Email address
                    </label>
                    <input
                        {...register('email', {
                            required: 'Enter the customer email address.',
                            pattern: {
                                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                                message: 'Enter a valid email address.',
                            },
                        })}
                        id="customer-email"
                        type="email"
                        autoComplete="email"
                        maxLength={254}
                        disabled={isSubmitting}
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={errors.email ? 'customer-email-error' : undefined}
                        className="h-11 w-full rounded-lg border border-slate-300 px-3 text-sm text-slate-900 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100"
                        placeholder="customer@example.com"
                    />
                    {errors.email && (
                        <p id="customer-email-error" className="mt-1.5 text-sm text-rose-700">
                            {errors.email.message}
                        </p>
                    )}
                </div>

                {notice && (
                    <p
                        role={notice.type === 'error' ? 'alert' : 'status'}
                        className={`rounded-lg px-4 py-3 text-sm ${
                            notice.type === 'success'
                                ? 'bg-emerald-50 text-emerald-900'
                                : 'bg-rose-50 text-rose-900'
                        }`}
                    >
                        {notice.message}
                    </p>
                )}

                <div className="flex flex-wrap items-center gap-3">
                    <button
                        type="submit"
                        disabled={isSubmitting || isSendingReset}
                        className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {isSubmitting ? 'Creating account...' : 'Create account and send email'}
                    </button>
                    {createdUser && (
                        <button
                            type="button"
                            onClick={() => sendSetupEmail(createdUser.email)}
                            disabled={isSendingReset}
                            className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {isSendingReset ? 'Sending email...' : 'Resend setup email'}
                        </button>
                    )}
                </div>
            </form>
        </section>
    )
}

export default CreateCustomer
