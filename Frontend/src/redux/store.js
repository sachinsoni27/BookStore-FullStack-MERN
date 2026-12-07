import { configureStore } from '@reduxjs/toolkit'
import cartReducer from './features/cart/cartSlice'
import savedBooksReducer from './features/savedBooks/savedBooksSlice'
import booksApi from './features/books/booksApi'
import ordersApi from './features/orders/ordersApi'
import { auth } from '../firebase/firebase.config'
import recordActivity from '../utils/recordActivity'

const getBookId = (book) => String(book?._id ?? book?.id ?? '')

const recordBookActivity = (action, book) => {
  recordActivity(action, {
      actorLabel: auth.currentUser?.email || 'anonymous',
      resourceId: getBookId(book) || undefined,
      resourceLabel: typeof book?.title === 'string' ? book.title : undefined,
  })
}

const activityMiddleware = (storeApi) => (next) => (action) => {
  const previousState = storeApi.getState()
  const result = next(action)
  const previousCart = previousState.cart.cartItems
  const previousSavedBooks = previousState.savedBooks.items

  if (action.type === 'cart/addToCart') {
    const alreadyInCart = previousCart.some((book) => getBookId(book) === getBookId(action.payload))
    if (!alreadyInCart) recordBookActivity('cart.added', action.payload)
  } else if (action.type === 'cart/removeFromCart') {
    const existed = previousCart.some((book) => getBookId(book) === getBookId(action.payload))
    if (existed) recordBookActivity('cart.removed', action.payload)
  } else if (action.type === 'cart/clearCart' && previousCart.length > 0) {
    recordBookActivity('cart.cleared')
  } else if (action.type === 'savedBooks/toggleSavedBook') {
    const wasSaved = previousSavedBooks.some((book) => getBookId(book) === getBookId(action.payload))
    recordBookActivity(wasSaved ? 'saved_book.removed' : 'saved_book.added', action.payload)
  } else if (action.type === 'savedBooks/clearSavedBooks' && previousSavedBooks.length > 0) {
    recordBookActivity('saved_books.cleared')
  }

  return result
}

export const store = configureStore({
  reducer: {
    cart: cartReducer,
    savedBooks: savedBooksReducer,
    [booksApi.reducerPath]: booksApi.reducer,
    [ordersApi.reducerPath]: ordersApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(activityMiddleware, booksApi.middleware, ordersApi.middleware),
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