import { createSlice } from '@reduxjs/toolkit'

const initialState = {
    orderType: '', // 'Collection', 'Delivery'
    isASAP: true,
    selectedTime: '',
    selectedAddress: '',
    orderPaymentMethod: '',
    orderTotal: 0,
    pointsRedeemed: 0,
    pointsEarned: 0,
    orderNotes: '',
    deliveryNotes: '',
    deliveryAddressFull: { },

    serviceFee: 0,
    deliveryFee: 0,
    discounts: 0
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
        setOrderTotal: (state, action) => {
            state.orderTotal = action.payload
        },
        setPaymentMethod: (state, action) => {
            state.orderPaymentMethod = action.payload
        },
        setPointsRedeemed: (state, action) => {
            state.pointsRedeemed = action.payload
        },
        setPointsEarned: (state, action) => {
            state.pointsEarned = action.payload
        },
        setOrderNotes: (state, action) => {
            state.orderNotes = action.payload
        },
        setDeliveryNotes: (state, action) => {
            state.deliveryNotes = action.payload
        },
        resetOrderDetails: (state) => {
            state.orderType = ''
            state.isASAP = true
            state.selectedTime = ''
            state.selectedAddress = ''
            state.orderPaymentMethod = ''
            state.orderTotal = 0
            state.pointsRedeemed = 0
            state.pointsEarned = 0
            state.orderNotes = ''
            state.deliveryNotes = ''
            state.deliveryAddressFull = { }
            state.deliveryFee = 0
            state.serviceFee = 0
            state.discounts = 0
        },
        setDeliveryAddressFull: (state, action) => {
            state.deliveryAddressFull = action.payload
        },
        setDeliveryFee: (state, action) => {
            state.deliveryFee = action.payload
        },
        setDiscounts: (state, action) => {
            state.discounts = action.payload
        },
        setServiceFee: (state, action) => {
            state.serviceFee = action.payload
        }
    }
})

export const {
    setOrderType,
    setOrderTotal,
    setOrderTime,
    setIsASAP,
    setDeliveryAddress,
    setPaymentMethod,
    setPointsRedeemed,
    setPointsEarned,
    setOrderNotes,
    setDeliveryNotes,
    resetOrderDetails,
    setDeliveryAddressFull,
    setDeliveryFee,
    setDiscounts,
    setServiceFee,
} = orderDetailsSlice.actions;

export const selectOrderType = state => state.orderDetails.orderType;
export const selectOrderTotal = state => state.orderDetails.orderTotal;
export const selectOrderTime = state => state.orderDetails.selectedTime;
export const selectIsASAP = state => state.orderDetails.isASAP;
export const selectDeliveryAddress = state => state.orderDetails.selectedAddress;
export const selectPaymentMethod = state => state.orderDetails.orderPaymentMethod;
export const selectPointsRedeemed = state => state.orderDetails.pointsRedeemed;
export const selectPointsEarned = state => state.orderDetails.pointsEarned;
export const selectOrderNotes = state => state.orderDetails.orderNotes;
export const selectDeliveryNotes = state => state.orderDetails.deliveryNotes;
export const selectDeliveryAddressFull = state => state.orderDetails.deliveryAddressFull

export const selectDeliveryFee = state => state.orderDetails.deliveryFee
export const selectServiceFee = state => state.orderDetails.serviceFee
export const selectDiscounts = state => state.orderDetails.discounts

export default orderDetailsSlice.reducer