import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux';
import { useDispatch } from 'react-redux';
import { useForm } from "react-hook-form"
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { clearCart, getCartItemPrice } from '../../redux/features/cart/cartSlice';

import Swal from'sweetalert2';
import {
    useCreateDemoOrderMutation,
    useCreateOrderMutation,
    useCreateStripeCheckoutMutation,
    useGetPaymentMethodsQuery,
} from '../../redux/features/orders/ordersApi';
import formatCurrency from '../../utils/formatCurrency';

const CheckoutPage = () => {
    const cartItems = useSelector(state => state.cart.cartItems);
    const dispatch = useDispatch();
    const totalPrice = Number(cartItems.reduce((acc, item) => acc + getCartItemPrice(item), 0).toFixed(2));
    const {  currentUser} = useAuth()
    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm()

    const { data: availablePaymentMethods, isLoading: isLoadingPaymentMethods, isError: isPaymentMethodsError } = useGetPaymentMethodsQuery();
    const [createOrder, {isLoading: isCreatingOrder}] = useCreateOrderMutation();
    const [createDemoOrder, {isLoading: isCreatingDemoOrder}] = useCreateDemoOrderMutation();
    const [createStripeCheckout, {isLoading: isStartingPayment}] = useCreateStripeCheckoutMutation();
    const navigate =  useNavigate()
    const [searchParams] = useSearchParams();

    const [isChecked, setIsChecked] = useState(false)
    const [paymentMethod, setPaymentMethod] = useState('')
    const isLoading = isLoadingPaymentMethods || isCreatingOrder || isCreatingDemoOrder || isStartingPayment

    useEffect(() => {
        if (!paymentMethod && availablePaymentMethods) {
            setPaymentMethod(
                availablePaymentMethods.stripe
                    ? 'stripe'
                    : availablePaymentMethods.demo
                        ? 'demo'
                        : 'cash_on_delivery'
            );
        } else if (!paymentMethod && isPaymentMethodsError) {
            setPaymentMethod('cash_on_delivery');
        }
    }, [availablePaymentMethods, isPaymentMethodsError, paymentMethod]);

    const onSubmit = async (data) => {
     
        const newOrder = {
            name: data.name,
            email: currentUser?.email,
            address: {
                street: data.address,
                city: data.city,
                country: data.country,
                state: data.state,
                zipcode: data.zipcode
        
            },
            phone: data.phone,
            productIds: cartItems.map(item => item?._id || ""),
            items: cartItems.map(item => ({
                productId: /^[a-f\d]{24}$/i.test(item?._id || "") ? item._id : undefined,
                title: item.title,
                price: getCartItemPrice(item),
                image: item.coverImage || item.image || "",
                quantity: 1,
            })),
            totalPrice: totalPrice,
        }
        
        try {
            if (paymentMethod === 'stripe') {
                const { url } = await createStripeCheckout(newOrder).unwrap();
                window.location.assign(url);
                return;
            }

            if (paymentMethod === 'demo') {
                const result = await createDemoOrder(newOrder).unwrap();
                dispatch(clearCart());
                await Swal.fire({
                    title: "Demo payment complete",
                    text: result.message,
                    icon: "success",
                });
                navigate("/orders");
                return;
            }

            await createOrder(newOrder).unwrap();
            dispatch(clearCart());
            Swal.fire({
                title: "Confirmed Order",
                text: "Your cash-on-delivery order was placed successfully.",
                icon: "warning",
                showCancelButton: true,
                confirmButtonColor: "#3085d6",
                cancelButtonColor: "#d33",
                confirmButtonText: "Yes, It's Okay!"
              });
              navigate("/orders")
        } catch (error) {
            console.error("Error place an order", error);
            Swal.fire({
                title: "Order not placed",
                text: error?.data?.message || "Please check your details and try again.",
                icon: "error",
            });
        }
    }

    if(isLoading) return <div role="status" className="p-6 text-center">Preparing checkout...</div>
    if (cartItems.length === 0) {
        return (
            <section className="min-h-screen flex flex-col items-center justify-center gap-4">
                <h2 className="text-xl font-semibold">Your cart is empty</h2>
                <Link to="/cart" className="text-blue-600 underline">Return to cart</Link>
            </section>
        );
    }
    return (
        <section>
            <div className="min-h-screen p-6 bg-gray-100 flex items-center justify-center">
                <div className="container max-w-screen-lg mx-auto">
                    <div>
                        <div>
                            <h2 className="font-semibold text-xl text-gray-600 mb-2">Checkout</h2>
                            <p className="text-gray-500 mb-2">Total Price: {formatCurrency(totalPrice)}</p>
                            <p className="text-gray-500 mb-6">Items: {cartItems.length > 0 ? cartItems.length : 0}</p>
                        </div>

                        {searchParams.get('payment') === 'cancelled' && (
                            <p role="status" className="mb-4 rounded bg-amber-50 p-3 text-sm text-amber-900">
                                Payment was cancelled. Your cart is still available; you can try again or choose cash on delivery.
                            </p>
                        )}
                        
                            <div className="bg-white rounded shadow-lg p-4 px-4 md:p-8 mb-6">
                                <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 gap-y-2 text-sm grid-cols-1 lg:grid-cols-3 my-8">
                                    <div className="text-gray-600">
                                        <p className="font-medium text-lg">Personal Details</p>
                                        <p>Please fill out all the fields.</p>
                                    </div>

                                    <div className="lg:col-span-2">
                                        <fieldset className="mb-6">
                                            <legend className="mb-2 font-medium text-gray-800">Payment method</legend>
                                            {isPaymentMethodsError && (
                                                <p role="status" className="mb-3 text-sm text-amber-800">
                                                    Online payment options could not be loaded. Cash on delivery is still available.
                                                </p>
                                            )}
                                            <div className="grid gap-3 sm:grid-cols-2">
                                                {availablePaymentMethods?.stripe && (
                                                    <label className="flex cursor-pointer items-start gap-3 rounded border border-gray-200 p-3">
                                                        <input
                                                            type="radio"
                                                            name="paymentMethod"
                                                            value="stripe"
                                                            checked={paymentMethod === 'stripe'}
                                                            onChange={() => setPaymentMethod('stripe')}
                                                        />
                                                        <span>
                                                            <span className="block font-medium">Pay online with Stripe</span>
                                                            <span className="text-gray-500">Secure card and available local payments</span>
                                                        </span>
                                                    </label>
                                                )}
                                                {availablePaymentMethods?.demo && (
                                                    <label className="flex cursor-pointer items-start gap-3 rounded border border-amber-300 bg-amber-50 p-3">
                                                        <input
                                                            type="radio"
                                                            name="paymentMethod"
                                                            value="demo"
                                                            checked={paymentMethod === 'demo'}
                                                            onChange={() => setPaymentMethod('demo')}
                                                        />
                                                        <span>
                                                            <span className="block font-medium">Demo payment (no real charge)</span>
                                                            <span className="text-gray-600">Simulates a successful payment for local testing only</span>
                                                        </span>
                                                    </label>
                                                )}
                                                <label className="flex cursor-pointer items-start gap-3 rounded border border-gray-200 p-3">
                                                    <input
                                                        type="radio"
                                                        name="paymentMethod"
                                                        value="cash_on_delivery"
                                                        checked={paymentMethod === 'cash_on_delivery'}
                                                        onChange={() => setPaymentMethod('cash_on_delivery')}
                                                    />
                                                    <span>
                                                        <span className="block font-medium">Cash on delivery</span>
                                                        <span className="text-gray-500">Pay when your order arrives</span>
                                                    </span>
                                                </label>
                                            </div>
                                        </fieldset>
                                        <div className="grid gap-4 gap-y-2 text-sm grid-cols-1 md:grid-cols-5">
                                            <div className="md:col-span-5">
                                                <label htmlFor="full_name">Full Name</label>
                                                <input
                                                    {...register("name", { required: true })}
                                                    type="text" name="name" id="name" className="h-10 border mt-1 rounded px-4 w-full bg-gray-50" />
                                            </div>

                                            <div className="md:col-span-5">
                                                <label htmlFor="email">Email Address</label>
                                                <input

                                                    type="text" name="email" id="email" className="h-10 border mt-1 rounded px-4 w-full bg-gray-50"
                                                    disabled
                                                    defaultValue={currentUser?.email}
                                                    placeholder="email@domain.com" />
                                            </div>
                                            <div className="md:col-span-5">
                                                <label htmlFor="phone">Phone Number</label>
                                                <input
                                                    {...register("phone", {
                                                        required: "Phone number is required",
                                                        pattern: {
                                                            value: /^\+?[0-9\s()-]{7,20}$/,
                                                            message: "Enter a valid phone number",
                                                        },
                                                    })}
                                                    type="tel" name="phone" id="phone" className="h-10 border mt-1 rounded px-4 w-full bg-gray-50" placeholder="+123 456 7890" />
                                                {errors.phone && <p className="mt-1 text-red-600">{errors.phone.message}</p>}
                                            </div>

                                            <div className="md:col-span-3">
                                                <label htmlFor="address">Address / Street</label>
                                                <input
                                                    {...register("address", { required: true })}
                                                    type="text" name="address" id="address" className="h-10 border mt-1 rounded px-4 w-full bg-gray-50" placeholder="" />
                                            </div>

                                            <div className="md:col-span-2">
                                                <label htmlFor="city">City</label>
                                                <input
                                                    {...register("city", { required: true })}
                                                    type="text" name="city" id="city" className="h-10 border mt-1 rounded px-4 w-full bg-gray-50" placeholder="" />
                                            </div>

                                            <div className="md:col-span-2">
                                                <label htmlFor="country">Country / region</label>
                                                <div className="h-10 bg-gray-50 flex border border-gray-200 rounded items-center mt-1">
                                                    <input
                                                        {...register("country", { required: true })}
                                                        name="country" id="country" placeholder="Country" className="px-4 appearance-none outline-none text-gray-800 w-full bg-transparent" />
                                                    <button tabIndex="-1" className="cursor-pointer outline-none focus:outline-none transition-all text-gray-300 hover:text-red-600">
                                                        <svg className="w-4 h-4 mx-2 fill-current" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                            <line x1="18" y1="6" x2="6" y2="18"></line>
                                                            <line x1="6" y1="6" x2="18" y2="18"></line>
                                                        </svg>
                                                    </button>
                                                    <button tabIndex="-1" className="cursor-pointer outline-none focus:outline-none border-l border-gray-200 transition-all text-gray-300 hover:text-blue-600">
                                                        <svg className="w-4 h-4 mx-2 fill-current" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="18 15 12 9 6 15"></polyline></svg>
                                                    </button>
                                                </div>
                                            </div>

                                            <div className="md:col-span-2">
                                                <label htmlFor="state">State / province</label>
                                                <div className="h-10 bg-gray-50 flex border border-gray-200 rounded items-center mt-1">
                                                    <input
                                                        {...register("state", { required: true })}
                                                        name="state" id="state" placeholder="State" className="px-4 appearance-none outline-none text-gray-800 w-full bg-transparent" />
                                                    <button className="cursor-pointer outline-none focus:outline-none transition-all text-gray-300 hover:text-red-600">
                                                        <svg className="w-4 h-4 mx-2 fill-current" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                            <line x1="18" y1="6" x2="6" y2="18"></line>
                                                            <line x1="6" y1="6" x2="18" y2="18"></line>
                                                        </svg>
                                                    </button>
                                                    <button tabIndex="-1" className="cursor-pointer outline-none focus:outline-none border-l border-gray-200 transition-all text-gray-300 hover:text-blue-600">
                                                        <svg className="w-4 h-4 mx-2 fill-current" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="18 15 12 9 6 15"></polyline></svg>
                                                    </button>
                                                </div>
                                            </div>

                                            <div className="md:col-span-1">
                                                <label htmlFor="zipcode">Zipcode</label>
                                                <input
                                                    {...register("zipcode", { required: true })}
                                                    type="text" name="zipcode" id="zipcode" className="transition-all flex items-center h-10 border mt-1 rounded px-4 w-full bg-gray-50" placeholder="" />
                                            </div>

                                            <div className="md:col-span-5 mt-3">
                                                <div className="inline-flex items-center">
                                                    <input
                                                        onChange={(e) => setIsChecked(e.target.checked)}
                                                        type="checkbox" name="billing_same" id="billing_same" className="form-checkbox" />
                                                    <label htmlFor="billing_same" className="ml-2 ">I am aggree to the <Link className='underline underline-offset-2 text-blue-600'>Terms & Conditions</Link> and <Link className='underline underline-offset-2 text-blue-600'>Shoping Policy.</Link></label>
                                                </div>
                                            </div>



                                            <div className="md:col-span-5 text-right">
                                                <div className="inline-flex items-end">
                                                    <button
                                                        disabled={!isChecked || isLoading || !paymentMethod}
                                                        className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded">
                                                        {paymentMethod === 'demo' ? 'Complete demo payment' : paymentMethod === 'stripe' ? 'Continue to Stripe' : 'Place an Order'}
                                                    </button>
                                                </div>
                                            </div>

                                        </div>
                                    </div>
                                </form>
                            </div>
                        


                    </div>


                </div>
            </div>
        </section>
    )
}

export default CheckoutPage