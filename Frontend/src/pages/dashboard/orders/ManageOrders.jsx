import { useEffect, useState } from 'react'
import Swal from 'sweetalert2'
import { Link, useSearchParams } from 'react-router-dom'
import { useGetAllOrdersQuery, useUpdateOrderStatusMutation } from '../../../redux/features/orders/ordersApi'
import formatCurrency from '../../../utils/formatCurrency'

const orderStatuses = [
    { value: 'processing', label: 'Processing' },
    { value: 'shipped', label: 'Shipped' },
    { value: 'delivered', label: 'Delivered' },
    { value: 'cancelled', label: 'Cancelled' },
]

const statusStyles = {
    processing: 'bg-amber-50 text-amber-800',
    shipped: 'bg-sky-50 text-sky-800',
    delivered: 'bg-emerald-50 text-emerald-800',
    cancelled: 'bg-rose-50 text-rose-800',
}

const paymentMethodLabel = (method) => {
    if (method === 'stripe') return 'Stripe';
    if (method === 'demo') return 'Demo payment';
    return 'Cash on delivery';
};

const formatDate = (date) => {
    const timestamp = Date.parse(date || '')
    if (!Number.isFinite(timestamp)) return 'Date unavailable'

    return new Intl.DateTimeFormat(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
    }).format(timestamp)
}

const getOrderItems = (order) => order.items?.length
    ? order.items
    : (order.productIds || []).map((productId) => ({ productId, title: String(productId) }))

const ManageOrders = () => {
    const [searchParams] = useSearchParams()
    const initialSearch = searchParams.get('search') || ''
    const [search, setSearch] = useState('')
    const [statusFilter, setStatusFilter] = useState('all')
    const [updatingOrderId, setUpdatingOrderId] = useState(null)
    const { data: orders = [], isLoading, isError, error, refetch } = useGetAllOrdersQuery()
    const [updateOrderStatus] = useUpdateOrderStatusMutation()

    useEffect(() => {
        setSearch(initialSearch)
    }, [initialSearch])

    const filteredOrders = orders.filter((order) => {
        const status = order.status || 'processing'
        const matchesStatus = statusFilter === 'all' || status === statusFilter
        const itemTitles = (order.items || []).map((item) => item.title || '').join(' ')
        const searchText = `${order._id} ${order.name || ''} ${order.email || ''} ${order.phone || ''} ${itemTitles}`.toLowerCase()
        return matchesStatus && searchText.includes(search.trim().toLowerCase())
    })

    const handleStatusChange = async (order, nextStatus) => {
        const currentStatus = order.status || 'processing'
        if (nextStatus === currentStatus) return

        if (nextStatus === 'cancelled') {
            const confirmation = await Swal.fire({
                title: 'Cancel this order?',
                text: `Order ${order._id.slice(-8)} will be marked cancelled.`,
                icon: 'warning',
                showCancelButton: true,
                confirmButtonText: 'Cancel order',
                cancelButtonText: 'Keep order',
                confirmButtonColor: '#dc2626',
            })
            if (!confirmation.isConfirmed) return
        }

        setUpdatingOrderId(order._id)
        try {
            await updateOrderStatus({ orderId: order._id, status: nextStatus }).unwrap()
            await Swal.fire({
                title: 'Order updated',
                icon: 'success',
                timer: 1300,
                showConfirmButton: false,
            })
        } catch (error) {
            await Swal.fire({
                title: 'Could not update order',
                text: error?.data?.message || 'Check the connection and try again.',
                icon: 'error',
            })
        } finally {
            setUpdatingOrderId(null)
        }
    }

    if (isLoading) return <p className="py-8 text-sm text-slate-600">Loading orders...</p>
    if (isError) {
        const isAuthenticationError = error?.status === 401 || error?.status === 403
        const errorMessage = isAuthenticationError
            ? 'Your admin session is missing or expired. Sign in again to view orders.'
            : error?.data?.message || error?.error || 'Check that the backend is running, then retry.'

        return (
            <div role="alert" className="flex flex-wrap items-center justify-between gap-3 py-8">
                <div>
                    <p className="font-medium text-rose-700">Could not load orders.</p>
                    <p className="mt-1 text-sm text-slate-600">{errorMessage}</p>
                </div>
                {isAuthenticationError ? (
                    <Link to="/admin" className="rounded bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2">
                        Sign in again
                    </Link>
                ) : (
                    <button type="button" onClick={refetch} className="rounded border border-slate-300 px-3 py-2 text-sm font-medium hover:bg-slate-50">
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
                    <h1 className="text-2xl font-semibold text-slate-900">Order management</h1>
                    <p className="mt-1 text-sm text-slate-600">Review orders and update fulfillment status.</p>
                </div>
                <p className="text-sm text-slate-600">{orders.length} total orders</p>
            </header>

            <div className="flex flex-wrap items-center gap-3 border-y border-slate-200 py-4">
                <label className="min-w-56 flex-1">
                    <span className="sr-only">Search orders</span>
                    <input
                        type="search"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search order, customer, email, or phone"
                        className="h-10 w-full rounded border border-slate-300 bg-white px-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    />
                </label>
                <label className="flex items-center gap-2 text-sm text-slate-600">
                    <span>Status</span>
                    <select
                        value={statusFilter}
                        onChange={(event) => setStatusFilter(event.target.value)}
                        className="h-10 rounded border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    >
                        <option value="all">All statuses</option>
                        {orderStatuses.map((status) => <option key={status.value} value={status.value}>{status.label}</option>)}
                    </select>
                </label>
            </div>

            {filteredOrders.length === 0 ? (
                <div className="py-12 text-center">
                    <h2 className="font-medium text-slate-800">{orders.length ? 'No matching orders' : 'No orders yet'}</h2>
                    <p className="mt-1 text-sm text-slate-600">
                        {orders.length ? 'Try another search or status filter.' : 'New customer orders will appear here.'}
                    </p>
                </div>
            ) : (
                <div className="overflow-x-auto rounded border border-slate-200 bg-white">
                    <table className="min-w-[980px] w-full border-collapse text-left text-sm">
                        <thead className="bg-slate-50 text-xs uppercase text-slate-600">
                            <tr>
                                <th scope="col" className="px-4 py-3 font-semibold">Order</th>
                                <th scope="col" className="px-4 py-3 font-semibold">Customer</th>
                                <th scope="col" className="px-4 py-3 font-semibold">Items</th>
                                <th scope="col" className="px-4 py-3 font-semibold">Total</th>
                                <th scope="col" className="px-4 py-3 font-semibold">Placed</th>
                                <th scope="col" className="px-4 py-3 font-semibold">Status</th>
                                <th scope="col" className="px-4 py-3 font-semibold">Details</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                            {filteredOrders.map((order) => {
                                const items = getOrderItems(order)
                                const address = order.address || {}
                                const addressText = [address.street, address.city, address.state, address.zipcode, address.country]
                                    .filter(Boolean)
                                    .join(', ')
                                const status = order.status || 'processing'

                                return (
                                    <tr key={order._id} className="align-top hover:bg-slate-50/70">
                                        <td className="whitespace-nowrap px-4 py-4 font-medium text-slate-900">#{order._id.slice(-8)}</td>
                                        <td className="px-4 py-4">
                                            <p className="font-medium text-slate-900">{order.name || 'Customer'}</p>
                                            <p className="mt-1 text-xs text-slate-600">{order.email}</p>
                                            <p className="mt-1 text-xs text-slate-600">{order.phone}</p>
                                        </td>
                                        <td className="whitespace-nowrap px-4 py-4 text-slate-700">{items.length} {items.length === 1 ? 'item' : 'items'}</td>
                                        <td className="whitespace-nowrap px-4 py-4 font-medium text-slate-900">{formatCurrency(order.totalPrice)}</td>
                                        <td className="whitespace-nowrap px-4 py-4 text-slate-600">{formatDate(order.createdAt)}</td>
                                        <td className="px-4 py-4">
                                            <label className="block">
                                                <span className={`mb-2 inline-flex rounded-full px-2.5 py-1 text-xs font-medium capitalize ${statusStyles[status] || 'bg-slate-100 text-slate-700'}`}>
                                                    {status}
                                                </span>
                                                <select
                                                    value={status}
                                                    onChange={(event) => handleStatusChange(order, event.target.value)}
                                                    disabled={updatingOrderId === order._id}
                                                    aria-label={`Update status for order ${order._id}`}
                                                    className="block h-9 w-36 rounded border border-slate-300 bg-white px-2 text-xs text-slate-800 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:opacity-60"
                                                >
                                                    {orderStatuses.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                                                </select>
                                            </label>
                                        </td>
                                        <td className="px-4 py-4">
                                            <details className="max-w-xs">
                                                <summary className="cursor-pointer font-medium text-indigo-700 hover:text-indigo-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500">
                                                    View details
                                                </summary>
                                                <div className="mt-3 min-w-64 space-y-3 whitespace-normal text-xs text-slate-700">
                                                    <div>
                                                        <h3 className="font-semibold text-slate-900">Payment</h3>
                                                        <p className="mt-1">{paymentMethodLabel(order.paymentMethod)} · {order.paymentStatus || 'pending'}</p>
                                                    </div>
                                                    <div>
                                                        <h3 className="font-semibold text-slate-900">Shipping address</h3>
                                                        <p className="mt-1">{addressText || 'Address unavailable'}</p>
                                                    </div>
                                                    <div>
                                                        <h3 className="font-semibold text-slate-900">Order items</h3>
                                                        <ul className="mt-1 space-y-1">
                                                            {items.map((item, index) => (
                                                                <li key={`${item.productId || item.title}-${index}`} className="flex justify-between gap-4">
                                                                    <span>{item.title || item.productId} × {item.quantity || 1}</span>
                                                                    <span className="whitespace-nowrap">{formatCurrency(item.price)}</span>
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    </div>
                                                </div>
                                            </details>
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    )
}

export default ManageOrders