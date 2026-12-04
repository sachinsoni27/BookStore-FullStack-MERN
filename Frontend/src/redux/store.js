import { configureStore } from '@reduxjs/toolkit'
import cartReducer from './features/cart/cartSlice'
import booksApi from './features/books/booksApi'
import ordersApi from './features/orders/ordersApi'

export const store = configureStore({
  reducer: {
    cart: cartReducer,
    [booksApi.reducerPath]: booksApi.reducer,
    [ordersApi.reducerPath]: ordersApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(booksApi.middleware, ordersApi.middleware),
})

let previousCartItems = store.getState().cart.cartItems;

store.subscribe(() => {
  const cartItems = store.getState().cart.cartItems;
  if (cartItems === previousCartItems) return;

  previousCartItems = cartItems;
  try {
    localStorage.setItem('cartItems', JSON.stringify(cartItems));
  } catch {
    // Ignore storage errors so cart actions still succeed when storage is unavailable.
  }
})