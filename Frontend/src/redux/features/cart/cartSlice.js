import { createSlice } from "@reduxjs/toolkit";
import Swal  from "sweetalert2";

const loadCartItems = () => {
    try {
        const savedItems = localStorage.getItem("cartItems");
        const parsedItems = savedItems ? JSON.parse(savedItems) : [];
        return Array.isArray(parsedItems) ? parsedItems : [];
    } catch {
        return [];
    }
};

const initialState = {
    cartItems: loadCartItems()
}

export const getCartItemId = (item) => item?._id ?? `featured-${item?.id}`;

export const getCartItemPrice = (item) => {
    const price = Number(item?.newPrice ?? item?.price ?? 0);
    return Number.isFinite(price) ? price : 0;
};

const cartSlice = createSlice({
    name: 'cart',
    initialState: initialState,
    reducers:{
        addToCart: (state, action) => {
            const existingItem = state.cartItems.find(item => getCartItemId(item) === getCartItemId(action.payload));
            if(!existingItem) {
                state.cartItems.push(action.payload)
                Swal.fire({
                    position: "top-end",
                    icon: "success",
                    title: "Product Added to the Cart",
                    showConfirmButton: false,
                    timer: 1500
                  });
            } else(
                Swal.fire({
                    title: "Already Added to the Cart",
                    text: "This book is already in your cart.",
                    icon: "info",
                    showCancelButton: false,
                    confirmButtonColor: "#3085d6",
                    confirmButtonText: "OK!"
                  })
            )
        },
        removeFromCart: (state, action) => {
            state.cartItems = state.cartItems.filter(item => getCartItemId(item) !== getCartItemId(action.payload))
        },
        clearCart: (state) => {
            state.cartItems = []
        }
    }
})

// export the actions   
export const  {addToCart, removeFromCart, clearCart} = cartSlice.actions;
export default cartSlice.reducer;