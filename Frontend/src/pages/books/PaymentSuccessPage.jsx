import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Link, useSearchParams } from 'react-router-dom';
import { clearCart } from '../../redux/features/cart/cartSlice';
import ordersApi, { useGetStripeSessionStatusQuery } from '../../redux/features/orders/ordersApi';

const PaymentSuccessPage = () => {
    const [searchParams] = useSearchParams();
    const sessionId = searchParams.get('session_id') || '';
    const dispatch = useDispatch();
    const [pollingEnabled, setPollingEnabled] = useState(true);
    const {
        data,
        error,
        isLoading,
    } = useGetStripeSessionStatusQuery(sessionId, {
        skip: !sessionId,
        pollingInterval: pollingEnabled ? 2000 : 0,
        skipPollingIfUnfocused: true,
    });

    useEffect(() => {
        if (data?.paymentStatus === 'paid') {
            dispatch(clearCart());
            dispatch(ordersApi.util.invalidateTags(['Orders']));
        }
        if (data?.paymentStatus && data.paymentStatus !== 'pending') {
            setPollingEnabled(false);
        }
        if (error) {
            setPollingEnabled(false);
        }
    }, [data?.paymentStatus, dispatch, error]);

    const isPaid = data?.paymentStatus === 'paid';
    const isFailed = data?.paymentStatus === 'failed';

    return (
        <main className="mx-auto flex min-h-[70vh] max-w-2xl flex-col items-center justify-center px-4 py-12 text-center">
            {isLoading ? (
                <p role="status" className="text-slate-600">Confirming your payment...</p>
            ) : isPaid ? (
                <>
                    <h1 className="text-3xl font-semibold text-emerald-800">Payment successful</h1>
                    <p className="mt-3 text-slate-600">Your order is confirmed. You can track its delivery in your orders.</p>
                    <Link to="/orders" className="mt-6 rounded bg-indigo-600 px-5 py-3 font-medium text-white hover:bg-indigo-700">
                        View your orders
                    </Link>
                </>
            ) : isFailed || error || !sessionId ? (
                <>
                    <h1 className="text-2xl font-semibold text-slate-900">Payment could not be confirmed</h1>
                    <p role="alert" className="mt-3 text-slate-600">
                        {error?.data?.message || 'The payment session is invalid or has expired. Your cart has not been cleared.'}
                    </p>
                    <Link to="/checkout" className="mt-6 rounded bg-indigo-600 px-5 py-3 font-medium text-white hover:bg-indigo-700">
                        Return to checkout
                    </Link>
                </>
            ) : (
                <>
                    <h1 className="text-2xl font-semibold text-slate-900">Payment is processing</h1>
                    <p role="status" className="mt-3 text-slate-600">We are waiting for Stripe to confirm the payment. This page will update automatically.</p>
                    <Link to="/orders" className="mt-6 text-indigo-700 underline">View your orders</Link>
                </>
            )}
        </main>
    );
};

export default PaymentSuccessPage;
