import Swal from 'sweetalert2'
import { Link } from 'react-router-dom'
import { useCancelOrderMutation, useGetOrderByEmailQuery } from '../../redux/features/orders/ordersApi'
import { useAuth } from '../../context/AuthContext';
import formatCurrency from '../../utils/formatCurrency';

const orderProgressSteps = ['processing', 'shipped', 'delivered'];

const orderStatusLabels = {
    processing: 'Processing',
    shipped: 'Shipped',
    delivered: 'Delivered',
    cancelled: 'Cancelled',
};

const orderStatusStyles = {
    processing: 'bg-amber-100 text-amber-900',
    shipped: 'bg-sky-100 text-sky-900',
    delivered: 'bg-emerald-100 text-emerald-900',
    cancelled: 'bg-rose-100 text-rose-900',
};

const paymentMethodLabel = (method) => {
    if (method === 'stripe') return 'Stripe';
    if (method === 'demo') return 'Demo payment';
    return 'Cash on delivery';
};

const formatDate = (value) => {
    const timestamp = Date.parse(value || '')
    if (!Number.isFinite(timestamp)) return 'Date unavailable'

    return new Intl.DateTimeFormat(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
    }).format(timestamp)
}

const getOrderItems = (order) => order.items?.length
    ? order.items
    : (order.productIds || []).map((productId) => ({ productId, title: String(productId), quantity: 1 }))

const OrderPage = () => {
    const { currentUser } = useAuth()
    const { data: orders = [], isLoading, isError, error, refetch } = useGetOrderByEmailQuery(
        currentUser?.email,
        { skip: !currentUser?.email }
    )
    const [cancelOrder, { isLoading: isCancelling }] = useCancelOrderMutation();

    const handleCancelOrder = async (orderId) => {
        const result = await Swal.fire({
            title: 'Cancel this order?',
            text: 'This will cancel all books in this order.',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Yes, cancel order',
            cancelButtonText: 'Keep order',
            confirmButtonColor: '#dc2626',
        });

        if (!result.isConfirmed) return;

        try {
            await cancelOrder({ orderId, email: currentUser.email }).unwrap();
            await Swal.fire({ title: 'Order cancelled', icon: 'success' });
        } catch (error) {
            await Swal.fire({
                title: 'Unable to cancel order',
                text: error?.data?.message || 'Please try again.',
                icon: 'error',
            });
        }
    };

    return (
        <main className="mx-auto min-h-screen max-w-5xl px-4 py-10 sm:px-6 lg:py-14">
            <header className="mb-8 flex flex-wrap items-end justify-between gap-3 border-b border-slate-200 pb-5">
                <div>
                    <h1 className="text-3xl font-semibold text-slate-900">Your orders</h1>
                    <p className="mt-2 text-sm text-slate-600">Track delivery and review the details of each order.</p>
                </div>
                {!isLoading && !isError && (
                    <p className="text-sm text-slate-600">{orders.length} {orders.length === 1 ? 'order' : 'orders'}</p>
                )}
            </header>

            {isLoading ? (
                <div role="status" aria-label="Loading your orders" className="space-y-4">
                    {[0, 1].map((item) => (
                        <div key={item} className="animate-pulse border-b border-slate-200 py-6">
                            <div className="h-5 w-40 rounded bg-slate-200" />
                            <div className="mt-4 h-3 w-full max-w-md rounded bg-slate-100" />
                            <div className="mt-6 h-24 rounded bg-slate-100" />
                        </div>
                    ))}
                    <span className="sr-only">Loading your orders...</span>
                </div>
            ) : isError ? (
                <div role="alert" className="flex flex-wrap items-center justify-between gap-4 py-8">
                    <div>
                        <h2 className="font-medium text-rose-800">Orders could not be loaded</h2>
                        <p className="mt-1 text-sm text-slate-600">{error?.data?.message || 'Check your connection and try again.'}</p>
                    </div>
                    <button type="button" onClick={refetch} className="rounded border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500">
                        Try again
                    </button>
                </div>
            ) : orders.length === 0 ? (
                <div className="py-16 text-center">
                    <h2 className="text-xl font-semibold text-slate-900">No orders yet</h2>
                    <p className="mt-2 text-sm text-slate-600">Your placed orders will appear here with their delivery status.</p>
                    <Link to="/books" className="mt-5 inline-flex h-10 items-center rounded bg-blue-700 px-4 text-sm font-semibold text-white hover:bg-blue-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2">
                        Browse books
                    </Link>
                </div>
            ) : (
                <div className="divide-y divide-slate-200">
                    {orders.map((order) => {
                        const status = order.status || 'processing'
                        const currentStep = orderProgressSteps.indexOf(status)
                        const items = getOrderItems(order)
                        const itemCount = items.reduce((total, item) => total + (Number(item.quantity) || 1), 0)
                        const address = order.address || {}
                        const addressText = [address.street, address.city, address.state, address.zipcode, address.country]
                            .filter(Boolean)
                            .join(', ')

                        return (
                            <article key={order._id} className="py-6 first:pt-0 last:pb-0">
                                <header className="flex flex-wrap items-start justify-between gap-4">
                                    <div>
                                        <p className="text-xs font-semibold uppercase text-slate-500">Order</p>
                                        <h2 className="mt-1 text-lg font-semibold text-slate-900">#{order._id.slice(-8)}</h2>
                                        <p className="mt-1 text-sm text-slate-600">Placed {formatDate(order.createdAt)}</p>
                                    </div>
                                    <div className="text-left sm:text-right">
                                        <span className={`inline-flex rounded-full px-3 py-1 text-sm font-medium ${orderStatusStyles[status] || 'bg-slate-100 text-slate-800'}`}>
                                            {orderStatusLabels[status] || status}
                                        </span>
                                        <p className="mt-2 text-lg font-semibold text-slate-900">{formatCurrency(order.totalPrice)}</p>
                                        <p className="text-sm text-slate-600">Payment: {order.paymentStatus || 'pending'} ({paymentMethodLabel(order.paymentMethod)})</p>
                                        <p className="text-sm text-slate-600">{itemCount} {itemCount === 1 ? 'item' : 'items'}</p>
                                    </div>
                                </header>

                                {status === 'cancelled' ? (
                                    <p className="mt-5 rounded bg-rose-50 px-3 py-2 text-sm text-rose-800">This order has been cancelled.</p>
                                ) : (
                                    <ol aria-label={`Delivery progress for order ${order._id}`} className="mt-6 grid max-w-xl grid-cols-3">
                                        {orderProgressSteps.map((step, stepIndex) => {
                                            const isComplete = stepIndex <= currentStep
                                            const isCurrent = stepIndex === currentStep

                                            return (
                                                <li key={step} aria-current={isCurrent ? 'step' : undefined} className="min-w-0 px-1 text-center">
                                                    <div className="flex items-center">
                                                        {stepIndex > 0 && <span className={`h-0.5 flex-1 ${stepIndex <= currentStep ? 'bg-emerald-600' : 'bg-slate-200'}`} />}
                                                        <span className={`h-3 w-3 shrink-0 rounded-full ${isComplete ? 'bg-emerald-600' : 'bg-slate-300'}`} />
                                                        {stepIndex < orderProgressSteps.length - 1 && <span className={`h-0.5 flex-1 ${stepIndex < currentStep ? 'bg-emerald-600' : 'bg-slate-200'}`} />}
                                                    </div>
                                                    <span className={`mt-2 block text-xs ${isComplete ? 'font-medium text-slate-800' : 'text-slate-500'}`}>
                                                        {orderStatusLabels[step]}
                                                    </span>
                                                </li>
                                            )
                                        })}
                                    </ol>
                                )}

                                <ul aria-label="Order items" className="mt-5 divide-y divide-slate-100 border-y border-slate-200">
                                    {items.map((item, itemIndex) => (
                                        <li key={`${item.productId || item.title || 'item'}-${itemIndex}`} className="flex items-center justify-between gap-4 py-3">
                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-medium text-slate-900">{item.title || item.productId}</p>
                                                <p className="mt-1 text-xs text-slate-600">Quantity: {Number(item.quantity) || 1}</p>
                                            </div>
                                            <p className="shrink-0 text-sm font-medium text-slate-800">{formatCurrency(item.price)}</p>
                                        </li>
                                    ))}
                                </ul>

                                <footer className="mt-4 flex flex-wrap items-center justify-between gap-3">
                                    <details className="text-sm">
                                        <summary className="cursor-pointer font-medium text-indigo-700 underline-offset-2 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500">
                                            Delivery details
                                        </summary>
                                        <div className="mt-2 space-y-1 text-slate-600">
                                            <p>{order.name || 'Customer'}{order.phone ? ` · ${order.phone}` : ''}</p>
                                            {addressText && <p>{addressText}</p>}
                                            <p className="break-all text-xs text-slate-500">Order ID: {order._id}</p>
                                        </div>
                                    </details>
                                    {status !== 'cancelled' && (
                                        <button
                                            type="button"
                                            onClick={() => handleCancelOrder(order._id)}
                                            disabled={isCancelling || (order.paymentMethod === 'stripe' && order.paymentStatus !== 'failed')}
                                            className="min-h-10 rounded border border-rose-300 px-3 py-2 text-sm font-medium text-rose-700 transition-colors hover:bg-rose-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 disabled:cursor-not-allowed disabled:opacity-60"
                                        >
                                        {isCancelling ? 'Cancelling...' : order.paymentMethod === 'stripe' && order.paymentStatus !== 'failed' ? 'Contact support to cancel' : 'Cancel order'}
                                        </button>
                                    )}
                                </footer>
                            </article>
                        )
                    })}
                </div>
            )}
        </main>
    )
}

export default OrderPage