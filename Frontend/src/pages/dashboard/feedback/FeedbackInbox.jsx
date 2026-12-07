import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import getBaseUrl from '../../../utils/baseURL'

const formatDate = (date) => {
    const timestamp = Date.parse(date || '')
    if (!Number.isFinite(timestamp)) return 'Date unavailable'

    return new Intl.DateTimeFormat(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
    }).format(timestamp)
}

const statusStyles = {
    new: 'bg-amber-50 text-amber-800',
    read: 'bg-sky-50 text-sky-800',
    replied: 'bg-emerald-50 text-emerald-800',
}

const FeedbackInbox = () => {
    const [feedback, setFeedback] = useState({ messages: [], total: 0, page: 1, totalPages: 1 })
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState(null)

    const loadFeedback = useCallback(async (page) => {
        setIsLoading(true)
        setError(null)

        try {
            const token = localStorage.getItem('token')
            const response = await fetch(`${getBaseUrl()}/api/contact/admin?page=${page}`, {
                headers: token ? { Authorization: `Bearer ${token}` } : {},
            })
            const result = await response.json().catch(() => ({}))

            if (!response.ok) {
                throw new Error(result.message || 'Unable to load user feedback.')
            }
            if (!Array.isArray(result.messages) || !Number.isInteger(result.totalPages)) {
                throw new Error('The server returned an unexpected feedback response.')
            }

            setFeedback(result)
        } catch (requestError) {
            setError(requestError instanceof Error
                ? requestError.message
                : 'Unable to load user feedback.')
        } finally {
            setIsLoading(false)
        }
    }, [])

    useEffect(() => {
        loadFeedback(1)
    }, [loadFeedback])

    if (isLoading && feedback.total === 0 && feedback.messages.length === 0) {
        return <p className="py-8 text-sm text-slate-600">Loading feedback...</p>
    }

    if (error) {
        const isAuthenticationError = error === 'Access Denied. No token provided'
            || error === 'Invalid credentials'
            || error === 'Admin access required'

        return (
            <div role="alert" className="flex flex-wrap items-center justify-between gap-3 py-8">
                <div>
                    <p className="font-medium text-rose-700">Could not load feedback.</p>
                    <p className="mt-1 text-sm text-slate-600">{error}</p>
                </div>
                {isAuthenticationError ? (
                    <Link to="/admin" className="rounded bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2">
                        Sign in again
                    </Link>
                ) : (
                    <button type="button" onClick={() => loadFeedback()} className="rounded border border-slate-300 px-3 py-2 text-sm font-medium hover:bg-slate-50">
                        Retry
                    </button>
                )}
            </div>
        )
    }

    return (
        <section className="space-y-5">
            <header className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-semibold text-slate-900">User feedback</h1>
                    <p className="mt-1 text-sm text-slate-600">Messages sent through the bookstore contact form.</p>
                </div>
                <p className="text-sm text-slate-600">{feedback.total} {feedback.total === 1 ? 'message' : 'messages'}</p>
            </header>

            {feedback.messages.length === 0 ? (
                <div className="py-12 text-center">
                    <h2 className="font-medium text-slate-800">No feedback yet</h2>
                    <p className="mt-1 text-sm text-slate-600">Customer messages will appear here when submitted.</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {feedback.messages.map((message) => (
                        <article key={message._id} className="rounded-lg border border-slate-200 bg-white p-5">
                            <header className="flex flex-wrap items-start justify-between gap-3">
                                <div>
                                    <h2 className="font-semibold text-slate-900">{message.name}</h2>
                                    <a href={`mailto:${message.email}`} className="mt-1 inline-block text-sm text-indigo-700 underline underline-offset-2 hover:text-indigo-900">
                                        {message.email}
                                    </a>
                                </div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${statusStyles[message.status] || 'bg-slate-100 text-slate-700'}`}>
                                        {message.status || 'new'}
                                    </span>
                                    <time dateTime={message.createdAt} className="text-xs text-slate-500">
                                        {formatDate(message.createdAt)}
                                    </time>
                                </div>
                            </header>
                            <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-6 text-slate-700">{message.message}</p>
                        </article>
                    ))}
                </div>
            )}

            {feedback.totalPages > 1 && (
                <nav aria-label="Feedback pages" className="flex items-center justify-between border-t border-slate-200 pt-4">
                    <button
                        type="button"
                        onClick={() => loadFeedback(feedback.page - 1)}
                        disabled={feedback.page <= 1 || isLoading}
                        className="rounded border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        Previous
                    </button>
                    <p className="text-sm text-slate-600">Page {feedback.page} of {feedback.totalPages}</p>
                    <button
                        type="button"
                        onClick={() => loadFeedback(feedback.page + 1)}
                        disabled={feedback.page >= feedback.totalPages || isLoading}
                        className="rounded border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        Next
                    </button>
                </nav>
            )}
        </section>
    )
}

export default FeedbackInbox
