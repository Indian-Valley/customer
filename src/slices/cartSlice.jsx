import { createSelector, createSlice } from '@reduxjs/toolkit'

const initialState = {
    items: []
}

export const cartSlice = createSlice({
    name: 'cart',
    initialState,
    reducers: {
        addToCart: (state, action) => {
            state.items = [...state.items, action.payload]
        },
        addAllToCart: (state, action) => {
            state.items = [...state.items, ...action.payload]
        },
        replaceCart: (state, action) => {
            state.items = action.payload
        },
        removeFromCart: (state, action) => {
            let index = state.items.findIndex(item => item.id === action.payload.id)
            if (index > -1) {
                state.items.splice(index, 1)
            } else {
                console.log("Can't find item to remove item from cart")
            }
        },
        emptyCart: (state, action) => {
            state.items = []
        }
    }
})

export const {
    addAllToCart,
    addToCart,
    emptyCart,
    removeFromCart,
    replaceCart
} = cartSlice.actions;

export const selectCartItems = state=>state.cart.items;
export const numCartItems = state=>state.cart.items.length;
export const numCartItemsById = (state, id)=>state.cart.items.filter(item=> item.id === id).length;
// One line per dish: { id, name, price, quantity }. Grouped by id, as two dishes can share a name.
export const selectCartLines = createSelector([selectCartItems], items => {
    const lines = new Map()
    for (const item of items) {
        lines.set(item.id, { ...item, quantity: (lines.get(item.id)?.quantity ?? 0) + 1 })
    }
    return [...lines.values()]
});
export const selectCartTotal = state=>state.cart.items.reduce((total, item)=> total + item.price, 0);


export default cartSlice.reducer