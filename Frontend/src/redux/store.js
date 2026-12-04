import { configureStore } from '@reduxjs/toolkit'
import cartReducer from './features/cart/cartSlice'
import savedBooksReducer from './features/savedBooks/savedBooksSlice'
import booksApi from './features/books/booksApi'
import ordersApi from './features/orders/ordersApi'

export const store = configureStore({
  reducer: {
    cart: cartReducer,
    savedBooks: savedBooksReducer,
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

let previousSavedBooks = store.getState().savedBooks.items;

store.subscribe(() => {
  const savedBooks = store.getState().savedBooks.items;
  if (savedBooks === previousSavedBooks) return;

  previousSavedBooks = savedBooks;
  try {
    localStorage.setItem('savedBooks', JSON.stringify(savedBooks));
  } catch {
    // Ignore storage errors so saved-book actions still succeed when storage is unavailable.
  }
})