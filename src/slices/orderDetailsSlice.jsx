import { createSlice } from '@reduxjs/toolkit'

const initialState = {
    orderType: '', // 'collection', 'delivery'
    isASAP: true,
    selectedTime: '',
    selectedAddress: '',
    orderPaymentMethod: '',
    orderTotal: 0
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
        }
    }
})

export const {
    setOrderType,
    setOrderTotal,
    setOrderTime,
    setIsASAP,
    setDeliveryAddress,
    setPaymentMethod
} = orderDetailsSlice.actions;

export const selectOrderType = state=>state.orderDetails.orderType;
export const selectOrderTotal = state=>state.orderDetails.orderTotal;
export const selectOrderTime = state=>state.orderDetails.selectedTime;
export const selectIsASAP = state=>state.orderDetails.isASAP;
export const selectDeliveryAddress = state=>state.orderDetails.selectedAddress;
export const selectPaymentMethod = state=>state.orderDetails.orderPaymentMethod;

export default orderDetailsSlice.reducer