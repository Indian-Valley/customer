import ApiManager from '@/src/apiManager/apiManager'
import CheckoutDetailsForm from '@/src/components/checkout/CheckoutDetailsForm'
import Header from '@/src/components/Header'
import LoadingButton from '@/src/components/LoadingButton'
import { useAuth } from '@/src/contexts/AuthContexts'
import { useTheme } from '@/src/contexts/ThemeContext'
import { numCartItems, removeFromCart, selectCartItems, selectCartTotal } from '@/src/slices/cartSlice'
import * as OrderDetails from '@/src/slices/orderDetailsSlice'
import { Picker } from '@react-native-picker/picker'

import { Divider, Icon, ListItem } from '@rneui/themed'
import { useStripe } from '@stripe/stripe-react-native'
import { useRouter } from 'expo-router'
import React, { useEffect, useState } from 'react'
import { ActivityIndicator, Alert, Modal, ScrollView, Text, TouchableOpacity, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useDispatch, useSelector } from 'react-redux'

export default function Checkout() {

    const { initPaymentSheet, presentPaymentSheet } = useStripe()

    const [loading, setLoading] = useState(false)

    const insets = useSafeAreaInsets()
    const { dark, colors, textStyle, shadowStyle, backgroundStyle } = useTheme()
    const navigation = useRouter()

    const [groupedItems, setGroupedItems] = useState([])

    const totalCartItems = useSelector(numCartItems)
    const cartTotal = useSelector(selectCartTotal)
    const cartItems = useSelector(selectCartItems)

    const orderPaymentMethod = useSelector(OrderDetails.selectPaymentMethod)
    const orderType = useSelector(OrderDetails.selectOrderType)
    const orderTotal = useSelector(OrderDetails.selectOrderTotal)
    const isASAP = useSelector(OrderDetails.selectIsASAP)
    const dispatch = useDispatch()

    const OPENING_TIME = new Date(2022, 1, 1, 17, 0, 0)
    const CLOSING_TIME = new Date(2022, 1, 1, 22, 0, 0)
    const [canOrderNow, setCanOrderNow] = useState(true)
    const [orderTimes, setOrderTimes] = useState([])

    const SERVICE_FEE = 0.5
    const MIN_DELIVERY_SPEND = 12
    const DELIVERY_FEE = 2
    const [discounts, setDiscounts] = useState(0)

    const { user } = useAuth()

    const [showOrderType, setShowOrderType] = useState(false)
    const [showOrderTime, setShowOrderTime] = useState(false)
    const [showOrderPayMethod, setShowOrderPayMethod] = useState(false)

    const orderTime = useSelector(OrderDetails.selectOrderTime)
    const [fieldsFilled, setFieldsFilled] = useState(false)

    const [addresses, setAddresses] = useState([])

    const calculateDiscounts = () => {
        let discount = 0
        // check free delivery...
        if (cartTotal > MIN_DELIVERY_SPEND) discount += DELIVERY_FEE
        // check cash collections...
        setDiscounts(discount)
    }

    const formatTime = (time) => {
        const addZero = (num) => {
            if (num < 10) {
                return '0' + num
            }
            return num
        }
        const hours = time.getHours()
        const minutes = time.getMinutes()

        return addZero(hours) + ':' + addZero(minutes)
    }

    const calcOrderTimes = () => {
        const now = new Date()
        const hours = now.getHours()
        const minutes = now.getMinutes()
        const times = []

        const asapTime = new Date((hours * 60 + ((minutes / 5) + 1) * 5 + 40) * 60000) // + 40-45 mins

        // console.log(now, asapTime)

        const timeStart = new Date(asapTime.getHours() * 3_600_000)
        timeStart.setTime(timeStart.getTime() + ((asapTime.getMinutes() / 30 + 1) * 30))

        if (hours > CLOSING_TIME.getHours() || (hours === CLOSING_TIME.getHours() && minutes >= CLOSING_TIME.getMinutes())) {
            setCanOrderNow(false)
        }
        if (hours < OPENING_TIME.getHours() || (hours === OPENING_TIME.getHours() && minutes < OPENING_TIME.getMinutes())) {
            setCanOrderNow(false)
        }

        if (!canOrderNow) {
            Alert.alert(`Hey ${user.first_names}`, `We are currently closed, but don't worry! You can place an order, and it will be delivered after we open at ${formatTime(OPENING_TIME)}`)

            const earliestTime = new Date(Math.max(now.getHours() * 3600000 + (now.getMinutes() + 40) * 60000, OPENING_TIME.getHours() * 3600000 + OPENING_TIME.getMinutes() * 60000))
            timeStart.setHours(earliestTime.getHours())
            timeStart.setMinutes((earliestTime.getMinutes() / 30 + 1) * 30)

            times.push({ label: `ASAP (approx. ${formatTime(earliestTime)})`, value: formatTime(earliestTime) })
        } else {
            times.push({ label: `ASAP (approx. ${formatTime(asapTime)})`, value: formatTime(asapTime) })
        }

        while (timeStart.getHours() < CLOSING_TIME.getHours() || (timeStart.getHours() === CLOSING_TIME.getHours() && timeStart.getMinutes() <= CLOSING_TIME.getMinutes())) {
            times.push({ label: formatTime(timeStart), value: formatTime(timeStart) })
            timeStart.setTime(timeStart.getTime() + 1_800_000) // add 30 mins
            // timeStart.setTime(timeStart.getHours() * 3_600_000 + timeStart.getMinutes() * 60000 + 1_800_000)
        }

        setOrderTimes(times)
    }

    const initializePaymentSheet = async () => {
        setLoading(true)
        const {
            paymentIntent,
            ephemeralKey
        } = await ApiManager.loadCheckout(user.stripe_id, cartItems, orderType === 'Delivery')

        const { error } = await initPaymentSheet({
            merchantDisplayName: 'Indian Valley',
            style: dark? 'alwaysDark' : 'alwaysLight',
            customerId: user.stripe_id,
            customerEphemeralKeySecret: ephemeralKey,
            paymentIntentClientSecret: paymentIntent,
            allowsDelayedPaymentMethods: false,
            returnURL: 'com.nexacommerceapps.indianvalley://home'
        })

        if (error) {
            console.log('error: ', error)
            setLoading(false)
        }
    }

    const openPaymentSheet = async () => {
        await initializePaymentSheet()

        const { error } = await presentPaymentSheet()

        if (error) {
            Alert.alert('Error', error.message)
            setLoading(false)
        } else {
            setLoading(false)
            navigation.dismiss()
            navigation.push('./preparing-order')
        }
    }

    const placeOrderPressed = () => {
        if (orderPaymentMethod === 'CARD') {
            openPaymentSheet()
        } else {
            navigation.dismiss()
            navigation.push('./preparing-order')
        }
    }

    const loadAddresses = async () => {
        setLoading(true)

        const res = await ApiManager.getCustomerAddress(user.customer_id)
        if (res.success) {
            setAddresses(res.data)
            // console.log(res.data)
        } else {
            console.log('error: ', res.error)
        }

        setLoading(false)
    }
    useEffect(() => {
        calcOrderTimes()
        loadAddresses()
    }, [])

    useEffect(() => {
        if (orderPaymentMethod !== '' && orderType !== '' && orderTime !== '') {
            setFieldsFilled(true)
        } else {
            setFieldsFilled(false)
        }
    }, [orderPaymentMethod, orderType, orderTime])

    useEffect(() => {

        setGroupedItems(cartItems.reduce((group, item) => {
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
                group.push({ 'name': item.name, 'id': item.id, 'quantity': 1, 'price': item.price })
            }
            return group
        }, []))

        calculateDiscounts()
        dispatch(OrderDetails.setOrderTotal(cartTotal + SERVICE_FEE + DELIVERY_FEE - discounts))
    }, [cartItems])


    return (
        <View style={backgroundStyle} className="h-full">

            <Header hasBack={true} title="Checkout"/>

            {totalCartItems === 0? (
                <View className="flex-1">
                    <View className="flex-col items-center justify-center my-auto">
                        <Icon name="production-quantity-limits" size={64} color={colors.text}/>
                        <Text style={textStyle} className="font-bold m-4 text-xl">Cart Empty</Text>

                    </View>
                </View>
            ) : (<>

                <ScrollView className="h-full"
                            overScrollMode="never"
                            showsVerticalScrollIndicator={false}>
                    <View className="min-h-full h-full">

                        <View style={[{ backgroundColor: colors.card }, shadowStyle]}
                              className="rounded-3xl m-4 ">
                            <View className="p-4">
                                <Text style={textStyle} className="text-2xl font-bold text-center mb-2">
                                    Order Details
                                </Text>
                                <Divider inset={true} insetType="middle"/>
                                <Text style={textStyle} className="text-sm text-center m-2">
                                    Please take a moment to check these before confirming your order.
                                </Text>
                            </View>

                            <View className="pb-2">
                                <ListItem containerStyle={{ backgroundColor: 'none' }}
                                          onPress={() => setShowOrderType(!showOrderType)}
                                          Component={TouchableOpacity}
                                          topDivider
                                          bottomDivider>
                                    <ListItem.Content>
                                        <ListItem.Title style={textStyle}>
                                            *Ordering for...
                                        </ListItem.Title>
                                    </ListItem.Content>
                                    <View className="">
                                        {orderType === ''? (
                                            <Text className="bg-red-600 text-white font-bold p-2 rounded-md">
                                                PLEASE SELECT
                                            </Text>
                                        ) : (
                                            <Text style={textStyle} className="p-2">
                                                {orderType.toString()}
                                            </Text>
                                        )}
                                    </View>

                                </ListItem>
                                <ListItem containerStyle={{ backgroundColor: 'none' }}
                                          onPress={() => setShowOrderPayMethod(true)}
                                          Component={TouchableOpacity}
                                          bottomDivider>
                                    <ListItem.Content>
                                        <ListItem.Title style={textStyle}>
                                            *Payment with...
                                        </ListItem.Title>
                                    </ListItem.Content>
                                    <View className="">
                                        {orderPaymentMethod === ''? (
                                            <Text className="bg-red-600 text-white font-bold p-2 rounded-md">
                                                PLEASE SELECT
                                            </Text>
                                        ) : (
                                            <Text style={textStyle} className="p-2">
                                                {orderPaymentMethod.toString()}
                                            </Text>
                                        )}
                                    </View>
                                </ListItem>
                                <ListItem containerStyle={{ backgroundColor: 'none' }}
                                          onPress={() => setShowOrderTime(!showOrderTime)}
                                          Component={TouchableOpacity}>
                                    <ListItem.Content>
                                        <ListItem.Title style={textStyle}>*Order time:</ListItem.Title>
                                    </ListItem.Content>
                                    <View className="">
                                        {orderTime === ''? (
                                            <Text className="bg-red-600 text-white font-bold p-2 rounded-md">
                                                PLEASE SELECT
                                            </Text>
                                        ) : (
                                            <Text style={textStyle} className="p-2">
                                                {isASAP? 'ASAP' : orderTime.toString()}
                                            </Text>
                                        )}
                                    </View>
                                </ListItem>
                            </View>
                        </View>

                        <View style={[{ backgroundColor: colors.card }, shadowStyle]}
                              className="rounded-3xl m-4">
                            <View className="p-4">
                                <Text style={textStyle} className="text-2xl font-bold text-center mb-2">
                                    Your Order
                                </Text>
                                <Divider inset={true} insetType="middle"/>
                                <Text style={textStyle} className="text-sm text-center m-2">
                                    Make sure you got everything!
                                </Text>
                            </View>
                            {groupedItems.map((dish, index) =>
                                <View key={index} className="flex-row items-center space-x-3 px-4 mb-2">
                                    <Text style={textStyle} className="font-bold">
                                        {dish.quantity} x
                                    </Text>
                                    <Text style={textStyle} className="flex-1">
                                        {dish.name}
                                    </Text>
                                    <Text style={textStyle} className="font-semibold text-xs">
                                        £{dish.price.toFixed(2)}
                                    </Text>
                                    <TouchableOpacity onPress={() => dispatch(removeFromCart({ id: dish.id }))}
                                                      style={{ backgroundColor: colors.link }}
                                                      className="p-1 rounded-full">
                                        <Icon name="remove" size={20} color={colors.linkText}/>
                                    </TouchableOpacity>
                                </View>
                            )}
                        </View>

                        <View style={{ backgroundColor: colors.card }}
                              className="p-8 rounded-t-3xl space-y-1 mt-auto">

                            <View className="flex-row justify-between items-center mb-1">
                                <Text style={textStyle}>Subtotal</Text>
                                <Text style={textStyle}>
                                    £{cartTotal.toFixed(2)}
                                </Text>
                            </View>
                            {orderType === 'Delivery'?
                                <View className="flex-row justify-between">
                                    <Text style={textStyle} className="text-sm">Delivery Fee</Text>
                                    <Text style={textStyle} className="text-sm">
                                        {cartTotal > MIN_DELIVERY_SPEND? 'FREE' : `£${DELIVERY_FEE.toFixed(2)}`}
                                    </Text>
                                </View>
                                : null
                            }
                            <View className="flex-row justify-between mb-1">
                                <Text style={textStyle} className="text-sm">Service Fee</Text>
                                <Text style={textStyle} className="text-sm">
                                    £{SERVICE_FEE.toFixed(2)}
                                </Text>
                            </View>
                            {discounts > 0?
                                <View className="flex-row justify-between mb-2">
                                    <Text style={textStyle} className="text-sm">Discounts</Text>
                                    <Text style={textStyle} className="text-sm">
                                        -£{discounts.toFixed(2)}
                                    </Text>
                                </View>
                                : null
                            }
                            <View className="flex-row justify-between mb-4 items-center">
                                <Text style={textStyle} className="font-extrabold ">Order Total</Text>
                                <Text style={textStyle} className="font-extrabold">{`£${orderTotal.toFixed(2)}`}</Text>
                            </View>

                            <View>
                                <LoadingButton onPress={placeOrderPressed}
                                               loading={loading}
                                               active={fieldsFilled}
                                               style={{ backgroundColor: colors.primary }}
                                               text="Checkout"/>
                            </View>
                        </View>

                    </View>
                </ScrollView>

            </>)}

            {showOrderPayMethod || showOrderTime || showOrderType? (
                <View style={{ opacity: 0.5 }}
                      className="w-full h-full bg-black absolute z-10 top-0 left-0"/>
            ) : null}

            <Modal visible={showOrderType}
                   animationType="slide"
                   transparent={true}>
                <View className="w-full h-full flex-col justify-end">

                    <View style={{ paddingBottom: insets.bottom, backgroundColor: colors.background }}
                          className="border rounded-t-3xl border-gray-500">

                        <View className="flex-row justify-between items-center p-4 rounded-t-3xl"
                              style={{ backgroundColor: colors.card }}>
                            <Text style={textStyle} className="text-2xl font-bold text-center">Order Type</Text>
                            <TouchableOpacity style={{ backgroundColor: colors.link }}
                                              className="p-1 rounded-full"
                                              onPress={() => setShowOrderType(false)}>
                                <Icon name="close" color={colors.linkText} size={28}/>
                            </TouchableOpacity>
                        </View>

                        <CheckoutDetailsForm addresses={addresses} setLoading={setLoading}/>

                    </View>
                </View>
            </Modal>

            <Modal visible={showOrderTime}
                   animationType="slide"
                   transparent={true}>
                <View className="w-full h-full flex-col justify-end">

                    <View style={{ paddingBottom: insets.bottom, backgroundColor: colors.background }}
                          className="border rounded-t-3xl border-gray-500">

                        <View className="flex-row justify-between items-center p-4 rounded-t-3xl"
                              style={{ backgroundColor: colors.card }}>
                            <Text style={textStyle} className="text-2xl font-bold text-center">Select Time</Text>
                            <TouchableOpacity style={{ backgroundColor: colors.link }}
                                              className="p-1 rounded-full"
                                              onPress={() => setShowOrderTime(false)}>
                                <Icon name="close" color={colors.linkText} size={28}/>
                            </TouchableOpacity>
                        </View>

                        <Divider/>

                        <View style={{ backgroundColor: colors.background }}>

                            <Picker selectedValue={orderTime}
                                    itemStyle={{ color: colors.text }}
                                    onValueChange={(itemValue, itemIndex) => {
                                        if (itemIndex === 0) {
                                            dispatch(OrderDetails.setIsASAP(true))
                                        } else {
                                            dispatch(OrderDetails.setIsASAP(false))
                                        }
                                        dispatch(OrderDetails.setOrderTime(itemValue))
                                    }}>
                                {orderTimes.map((time, index) => (
                                    <Picker.Item key={index} label={time.label} value={time.value}/>)
                                )}
                            </Picker>
                        </View>
                    </View>
                </View>
            </Modal>

            <Modal visible={showOrderPayMethod}
                   animationType="slide"
                   transparent={true}>
                <View className="w-full h-full flex-col justify-end">

                    <View style={{ paddingBottom: insets.bottom, backgroundColor: colors.background }}
                          className="border rounded-t-3xl border-gray-500">

                        <View className="flex-row justify-between items-center p-4 rounded-t-3xl"
                              style={{ backgroundColor: colors.card }}>
                            <Text style={textStyle} className="text-2xl font-bold text-center">
                                Select Payment Method
                            </Text>
                            <TouchableOpacity style={{ backgroundColor: colors.link }}
                                              className="p-1 rounded-full"
                                              onPress={() => setShowOrderPayMethod(false)}>
                                <Icon name="close" color={colors.linkText} size={28}/>
                            </TouchableOpacity>
                        </View>

                        <Divider/>

                        <View className="my-4 border-y-2 border-gray-300">
                            <Divider/>
                            <ListItem bottomDivider
                                      Component={TouchableOpacity}
                                      containerStyle={{ backgroundColor: colors.card }}
                                      onPressIn={() => {
                                          dispatch(OrderDetails.setPaymentMethod('CASH'))
                                      }}>
                                <ListItem.Content>
                                    <ListItem.Title style={textStyle} className="text-lg font-bold p-2">
                                        CASH
                                    </ListItem.Title>
                                </ListItem.Content>
                                {orderPaymentMethod === 'CASH'?
                                    <Icon name="check-circle-outline" type="material" color={colors.link} size={20}/> :
                                    <Icon name="radio-button-unchecked" type="material" color={colors.link} size={20}/>
                                }
                            </ListItem>

                            <ListItem containerStyle={{ backgroundColor: colors.card }}
                                      Component={TouchableOpacity}
                                      onPressIn={() => {
                                          dispatch(OrderDetails.setPaymentMethod('CARD'))
                                      }}>
                                <ListItem.Content>
                                    <ListItem.Title style={textStyle} className="text-lg font-bold p-2">
                                        CARD
                                    </ListItem.Title>
                                </ListItem.Content>
                                {orderPaymentMethod === 'CARD'?
                                    <Icon name="check-circle-outline" type="material" color={colors.link} size={20}/> :
                                    <Icon name="radio-button-unchecked" type="material" color={colors.link} size={20}/>
                                }
                            </ListItem>
                        </View>
                    </View>
                </View>
            </Modal>

            {loading?
                <View className="absolute left-0 top-0 w-full h-full flex items-center justify-center">
                    <View className="absolute left-0 top-0 w-full h-full opacity-50 bg-black"/>
                    <ActivityIndicator size="large" color="white"/>
                </View> :
                null
            }
        </View>
    )
}