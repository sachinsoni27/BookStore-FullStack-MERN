import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import getBaseUrl from "../../../utils/baseURL";

const baseQuery = fetchBaseQuery({
    baseUrl: `${getBaseUrl()}/api/orders`,
    credentials: 'include',
    prepareHeaders: (headers) => {
        const token = localStorage.getItem('token');
        if (token) headers.set('Authorization', `Bearer ${token}`);
        return headers;
    },
});

const ordersApi = createApi({
    reducerPath: 'ordersApi',
    baseQuery,
    tagTypes: ['Orders'],
    endpoints: (builder) => ({
        createOrder: (builder.mutation) ({
            query: (newOrder) => ({
                url: "/",
                method: "POST",
                body: newOrder,
                credentials: 'include',
            }),
            invalidatesTags: ['Orders'],
        }),
        createDemoOrder: builder.mutation({
            query: (orderDetails) => ({
                url: "/demo/checkout",
                method: "POST",
                body: orderDetails,
            }),
            invalidatesTags: ['Orders'],
        }),
        createStripeCheckout: builder.mutation({
            query: (orderDetails) => ({
                url: "/stripe/checkout",
                method: "POST",
                body: orderDetails,
            }),
        }),
        getStripeSessionStatus: builder.query({
            query: (sessionId) => `${getBaseUrl()}/api/payments/stripe/sessions/${encodeURIComponent(sessionId)}`,
        }),
        getPaymentMethods: builder.query({
            query: () => `${getBaseUrl()}/api/payments/methods`,
        }),
        getOrderByEmail: (builder.query) ({
            query: (email) => ({
                url: `/email/${email}`
            }),
            providesTags: ['Orders']
        }),
        getAllOrders: builder.query({
            query: () => '/admin',
            providesTags: ['Orders'],
        }),
        updateOrderStatus: builder.mutation({
            query: ({ orderId, status }) => ({
                url: `/${orderId}/status`,
                method: 'PATCH',
                body: { status },
            }),
            invalidatesTags: ['Orders'],
        }),
        cancelOrder: (builder.mutation) ({
            query: ({ orderId, email }) => ({
                url: `/${orderId}/cancel`,
                method: 'PATCH',
                body: { email },
            }),
            invalidatesTags: ['Orders'],
        }),
    })
})

export const {
    useCreateOrderMutation,
    useCreateDemoOrderMutation,
    useCreateStripeCheckoutMutation,
    useGetStripeSessionStatusQuery,
    useGetPaymentMethodsQuery,
    useGetOrderByEmailQuery,
    useGetAllOrdersQuery,
    useUpdateOrderStatusMutation,
    useCancelOrderMutation,
} = ordersApi;

export default ordersApi;