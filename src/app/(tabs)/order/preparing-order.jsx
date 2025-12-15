import { useTheme } from '@/src/contexts/ThemeContext'
import {
    selectIsASAP,
    selectOrderTotal,
    selectOrderType,
    selectDeliveryAddress,
    selectOrderTime,
    selectPaymentMethod
} from '@/src/slices/orderDetailsSlice'
import { useRouter } from 'expo-router'
import React, { useEffect } from 'react'
import { Image, Text, View } from 'react-native'

import { useSelector } from 'react-redux'
import ApiManager from '@/src/apiManager/apiManager'
import { useAuth } from '@/src/contexts/AuthContexts'
import { selectCartItems } from '@/src/slices/cartSlice'


export default function OrderPreparingScreen() {

    const { textStyle } = useTheme()
    const { user } = useAuth()

    const cartItems = useSelector(selectCartItems)
    const orderTotal = useSelector(selectOrderTotal)
    const orderType = useSelector(selectOrderType)
    const orderASAP = useSelector(selectIsASAP)
    const orderTime = useSelector(selectOrderTime)
    const orderPaymentMethod = useSelector(selectPaymentMethod)
    const orderAddress = useSelector(selectDeliveryAddress)

    const navigation = useRouter()
    useEffect(() => {

        const orderItems = cartItems.reduce((group, item) => {
            let listIndex = -1
            for (let i = 0; i < group.length; i++) {
                if (group[i].name === item.name) {
                    listIndex = i
                    break
                }
            }

            if (listIndex !== -1) {
                group[listIndex].quantity += 1
            } else {
                group.push({ 'name': item.name, 'quantity': 1, 'price': item.price })
            }
            return group
        }, [])

        // console.log('orderItems: ', orderItems);

        async function postOrderToServer() {
            const delivery = orderType === 'Delivery'
            const res = await ApiManager.newOrder(
                `${user.first_names} ${user.last_name}`,
                user.customer_id,
                orderItems,
                orderTotal,
                delivery,
                orderASAP,
                orderTime,
                orderPaymentMethod,
                delivery? orderAddress : null
            )
            console.log('res', res)
            if (res?.success) {
                navigation.dismiss()
                navigation.push('/order/order-confirmation')
            } else {
                console.log('error: ', res?.error)
                navigation.dismiss()
                navigation.push('/order/order-error')
            }
        }

        postOrderToServer()
    })
    return (
        <View className="flex-1 bg-white justify-center items-center">
            <Image source={require('@/assets/images/chef.gif')} className="w-80 h-80"/>
            <Text style={textStyle} className="font-bold text-lg">Placing your order...</Text>
        </View>
    )
}