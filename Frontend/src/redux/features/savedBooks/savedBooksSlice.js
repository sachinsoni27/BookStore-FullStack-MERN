import { createSlice } from "@reduxjs/toolkit";

const loadSavedBooks = () => {
    try {
        const savedBooks = localStorage.getItem("savedBooks");
        const parsedBooks = savedBooks ? JSON.parse(savedBooks) : [];
        return Array.isArray(parsedBooks) ? parsedBooks : [];
    } catch {
        return [];
    }
};

export const getSavedBookId = (book) => book?._id ?? `featured-${book?.id}`;

const savedBooksSlice = createSlice({
    name: "savedBooks",
    initialState: {
        items: loadSavedBooks(),
    },
    reducers: {
        toggleSavedBook: (state, action) => {
            const bookId = getSavedBookId(action.payload);
            const savedIndex = state.items.findIndex((book) => getSavedBookId(book) === bookId);

            if (savedIndex === -1) {
                state.items.push(action.payload);
            } else {
                state.items.splice(savedIndex, 1);
            }
        },
        clearSavedBooks: (state) => {
            state.items = [];
        },
    },
});

export const { toggleSavedBook, clearSavedBooks } = savedBooksSlice.actions;
export default savedBooksSlice.reducer;