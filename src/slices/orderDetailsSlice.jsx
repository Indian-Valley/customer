import { createSlice } from '@reduxjs/toolkit'

// The customer's choices at checkout, kept so they're still there if checkout is closed and
// opened again.
const initialState = {
    orderType: '', // 'Collection', 'Delivery'
    isASAP: true,
    selectedTime: '', // when it isn't ASAP
    selectedAddress: '',
    orderPaymentMethod: '', // 'CASH', 'CARD'
    pointsRedeemed: 0,
    orderNotes: ''
}

export const orderDetailsSlice = createSlice({
    name: 'orderDetails',
    initialState,
    reducers: {
        setOrderType: (state, action) => {
            state.orderType = action.payload
        },
        setOrderTime: (state, action) => {
            state.selectedTime = action.payload
        },
        setIsASAP: (state, action) => {
            state.isASAP = action.payload
        },
        setDeliveryAddress: (state, action) => {
            state.selectedAddress = action.payload
        },
        setPaymentMethod: (state, action) => {
            state.orderPaymentMethod = action.payload
        },
        setPointsRedeemed: (state, action) => {
            state.pointsRedeemed = action.payload
        },
        setOrderNotes: (state, action) => {
            state.orderNotes = action.payload
        },
        // The choices made for an old order. If its address has been deleted, checkout uses another.
        repeatOrder: (state, { payload: order }) => ({
            ...initialState,
            orderType: order.is_delivery? 'Delivery' : 'Collection',
            selectedAddress: order.delivery_address ?? '',
            orderPaymentMethod: order.payment_method,
            orderNotes: order.notes
        }),
        resetOrderDetails: () => initialState
    }
})

export const {
    setOrderType,
    setOrderTime,
    setIsASAP,
    setDeliveryAddress,
    setPaymentMethod,
    setPointsRedeemed,
    setOrderNotes,
    repeatOrder,
    resetOrderDetails
} = orderDetailsSlice.actions;

export const selectOrderType = state => state.orderDetails.orderType;
export const selectOrderTime = state => state.orderDetails.selectedTime;
export const selectIsASAP = state => state.orderDetails.isASAP;
export const selectDeliveryAddress = state => state.orderDetails.selectedAddress;
export const selectPaymentMethod = state => state.orderDetails.orderPaymentMethod;
export const selectPointsRedeemed = state => state.orderDetails.pointsRedeemed;
export const selectOrderNotes = state => state.orderDetails.orderNotes;

export default orderDetailsSlice.reducer
