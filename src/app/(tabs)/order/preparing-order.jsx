import ApiManager from '@/src/apiManager/apiManager'
import { useAuth } from '@/src/contexts/AuthContexts'
import { useTheme } from '@/src/contexts/ThemeContext'
import { selectCartItems } from '@/src/slices/cartSlice'
import * as OrderDetails from '@/src/slices/orderDetailsSlice'

import { useRouter } from 'expo-router'
import { useEffect } from 'react'
import { Image, Text, View } from 'react-native'

import { useSelector } from 'react-redux'


export default function OrderPreparingScreen() {

    const { textStyle, backgroundStyle } = useTheme()
    const { user } = useAuth()

    const cartItems = useSelector(selectCartItems)
    const orderTotal = useSelector(OrderDetails.selectOrderTotal)
    const orderType = useSelector(OrderDetails.selectOrderType)
    const orderASAP = useSelector(OrderDetails.selectIsASAP)
    const orderTime = useSelector(OrderDetails.selectOrderTime)
    const orderPaymentMethod = useSelector(OrderDetails.selectPaymentMethod)
    const orderAddress = useSelector(OrderDetails.selectDeliveryAddress)
    const orderNotes = useSelector(OrderDetails.selectOrderNotes)
    const deliveryNotes = useSelector(OrderDetails.selectDeliveryNotes)
    const pointsRedeemed = useSelector(OrderDetails.selectPointsRedeemed)
    const pointsEarned = useSelector(OrderDetails.selectPointsEarned)
    const deliveryFee = useSelector(OrderDetails.selectDeliveryFee)
    const serviceFee = useSelector(OrderDetails.selectServiceFee)
    const discounts = useSelector(OrderDetails.selectDiscounts)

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
                group.push({ name: item.name, quantity: 1, price: item.price })
            }
            return group
        }, [])

        // console.log('orderItems: ', orderItems);

        async function postOrderToServer() {
            const delivery = orderType === 'Delivery'
            let notes = orderNotes? orderNotes.trim() : ''
            notes = deliveryNotes? (notes.length > 0? notes + '\n\n' + deliveryNotes : deliveryNotes) : notes

            const res = await ApiManager.newOrder(
                `${user.first_names} ${user.last_name}`,
                user.customer_id,
                orderItems,
                orderTotal,
                delivery,
                orderASAP,
                orderTime,
                orderPaymentMethod,
                delivery? orderAddress : null,
                notes.length > 0? notes : null,
                pointsRedeemed,
                pointsEarned,

            )
            console.log('res', res)

            navigation.dismiss()
            if (res?.success) {
                navigation.navigate('/(tabs)/order/order-confirmation')
            } else {
                console.log('error: ', res?.error)
                navigation.navigate('//(tabs)/order/order-error')
            }
        }

        postOrderToServer()
    }, [])

    return (
        <View style={backgroundStyle} className="flex-1 justify-center items-center">

            <View className="m-2 aspect-square rounded-3xl overflow-hidden items-center justify-center">
                <Image source={require('@/assets/images/chef.gif')} className="w-64 h-64"/>
            </View>
            <Text style={textStyle} className="font-bold text-lg">Placing your order...</Text>

        </View>
    )
}