import ApiManager from '@/src/apiManager/apiManager'
import { useAuth } from '@/src/contexts/AuthContexts'
import { useTheme } from '@/src/contexts/ThemeContext'
import { numCartItems, removeFromCart, selectCartItems, selectCartTotal } from '@/src/slices/cartSlice'
import * as OrderDetails from '@/src/slices/orderDetailsSlice'
import { get } from '@/src/storage'
import { isValidPhone, normalisePhone } from '@/src/utils/phone'
import { Picker } from '@react-native-picker/picker'

import { Icon } from '@rneui/themed'
import { useStripe } from '@stripe/stripe-react-native'
import { useRouter } from 'expo-router'
import { useEffect, useMemo, useState } from 'react'
import {
    ActivityIndicator,
    Alert,
    Modal,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useDispatch, useSelector } from 'react-redux'
import CheckoutDetailsForm from '../../../components/order/checkout/CheckoutDetailsForm'
import Header from '../../../components/ui/Header/Header'
import LoadingButton from '../../../components/ui/LoadingButton'


export default function Checkout() {
    const { initPaymentSheet, presentPaymentSheet } = useStripe()
    const [loading, setLoading] = useState(false)

    const insets = useSafeAreaInsets()
    const { dark, colors, textStyle, shadowStyle, backgroundStyle, insetShadowStyle, boxShadowLargeStyle } = useTheme()
    const navigation = useRouter()

    const [groupedItems, setGroupedItems] = useState([])

    const totalCartItems = useSelector(numCartItems)
    const cartTotal = useSelector(selectCartTotal)
    const cartItems = useSelector(selectCartItems)

    const orderPaymentMethod = useSelector(OrderDetails.selectPaymentMethod)
    const orderType = useSelector(OrderDetails.selectOrderType)
    const orderTotal = useSelector(OrderDetails.selectOrderTotal)
    const isASAP = useSelector(OrderDetails.selectIsASAP)
    const orderTime = useSelector(OrderDetails.selectOrderTime)
    const deliveryAddress = useSelector(OrderDetails.selectDeliveryAddress)
    const pointsRedeemed = useSelector(OrderDetails.selectPointsRedeemed)
    const pointsEarned = useSelector(OrderDetails.selectPointsEarned)
    const orderNotes = useSelector(OrderDetails.selectOrderNotes)
    const deliveryNotes = useSelector(OrderDetails.selectDeliveryNotes)

    const dispatch = useDispatch()

    const OPENING_TIME = 17 * 60
    const CLOSING_TIME = 22 * 60
    const [orderTimes, setOrderTimes] = useState([])

    const [SERVICE_FEE, setServiceFee] = useState(0.5)
    const [MIN_DELIVERY_SPEND, setMinDeliverySpend] = useState(15)
    const [DELIVERY_FEE, setDeliveryFee] = useState(2.5)
    const [discounts, setDiscounts] = useState(0)

    const [showOrderType, setShowOrderType] = useState(false)
    const [showOrderTime, setShowOrderTime] = useState(false)
    const [showOrderPayMethod, setShowOrderPayMethod] = useState(false)

    const [canPlaceOrder, setCanPlaceOrder] = useState(false)
    const [addresses, setAddresses] = useState([])

    // Scroll indicator state
    const [isAtBottom, setIsAtBottom] = useState(false)

    useEffect(() => {
        setLoading(true)

        async function loadFees() {
            setServiceFee(await get('Service Fee'))
            setMinDeliverySpend(await get('Minimum Delivery'))
            setDeliveryFee(await get('Delivery Fee'))
            setLoading(false)
        }

        loadFees()
    }, [])

    const { user, updateUserData } = useAuth()

    // Contact number: optional at sign-up (App Store 5.1.1(v)) but needed to fulfil an order.
    const [contactPhone, setContactPhone] = useState(user?.tel || '')
    const phoneValid = isValidPhone(contactPhone)

    useEffect(() => {
        if (user?.tel) setContactPhone(current => current || user.tel)
    }, [user?.tel])

    // Loyalty points
    const availablePoints = user?.points_balance || 0

    // Calculate base discounts 10% off on cash+collection
    const calculateDiscounts = () => {
        let discount = 0
        if (orderType === 'Collection' && orderPaymentMethod === 'CASH') discount += cartTotal * 0.1
        setDiscounts(discount)
    }

    // Times are kept as minutes since midnight. (Building Dates from them shifts every slot by an
    // hour, because the UK's clock was an hour ahead of UTC for the whole of 1970.)
    const formatTime = (totalMinutes) => {
        const addZero = (num) => String(num).padStart(2, '0')
        return addZero(Math.floor(totalMinutes / 60)) + ':' + addZero(totalMinutes % 60)
    }

    const calcOrderTimes = () => {
        const date = new Date()
        const now = date.getHours() * 60 + date.getMinutes()

        // The next 5-minute mark, plus 40 minutes to prepare
        const earliest = (Math.floor(now / 5) + 1) * 5 + 40

        let asapTime
        if (now >= CLOSING_TIME || now < OPENING_TIME) {
            Alert.alert(`Hey ${user?.first_names || 'there'}`, `We are currently closed, but don't worry! You can place an order, and it will be delivered after we open at ${formatTime(OPENING_TIME)}`)
            asapTime = now >= CLOSING_TIME? OPENING_TIME : Math.max(earliest, OPENING_TIME)
        } else {
            asapTime = earliest
        }

        const times = [{ label: `ASAP (approx. ${formatTime(asapTime)})`, value: formatTime(asapTime) }]

        // Then every quarter of an hour after that until closing
        for (let time = (Math.floor(asapTime / 15) + 1) * 15; time <= CLOSING_TIME; time += 15) {
            times.push({ label: formatTime(time), value: formatTime(time) })
        }

        setOrderTimes(times)
    }

    const loadAddresses = async () => {
        setLoading(true)
        if (user?.customer_id) {
            const res = await ApiManager.getCustomerAddress(user.customer_id)
            if (res.success) {
                setAddresses(res.data)
            } else {
                console.log('error loading addresses: ', res.error)
            }
        }
        setLoading(false)
    }

    useEffect(() => {
        calcOrderTimes()
        loadAddresses()
    }, [user?.customer_id])

    // The server rejects a delivery without an address, and by then a card has been charged.
    const needsAddress = orderType === 'Delivery' && !addresses.some(address => address.id === deliveryAddress)

    const selectOrderTime = (time, isASAP) => {
        dispatch(OrderDetails.setIsASAP(isASAP))
        dispatch(OrderDetails.setOrderTime(time))
    }

    useEffect(() => {
        const fieldsFilled = (orderPaymentMethod !== '' && orderType !== '' && orderTime !== '' && orderTime !== 'UNSELECTED')
        setCanPlaceOrder(fieldsFilled && phoneValid && !needsAddress)
    }, [orderPaymentMethod, orderType, orderTime, phoneValid, needsAddress])

    // Group items and calculate totals / points
    useEffect(() => {
        const grouped = cartItems.reduce((group, item) => {
            let listIndex = group.findIndex(g => g.name === item.name)
            if (listIndex !== -1) {
                group[listIndex].quantity += 1
            } else {
                group.push({ name: item.name, id: item.id, quantity: 1, price: item.price })
            }
            return group
        }, [])
        setGroupedItems(grouped)
        calculateDiscounts()
    }, [cartItems])

    // Group items and calculate totals / points
    useEffect(() => {
        calculateDiscounts()
    }, [orderType, orderPaymentMethod])

    // Calculate points earned (10 pts per £1 spent on items/subtotal)
    const calculatedPointsEarned = useMemo(() => {
        return Math.floor(cartTotal) * 10
    }, [cartTotal])

    // Calculate maximum points discount possible
    const maxPointsRedeemable = useMemo(() => {
        const maxSpendablePointsByBalance = Math.floor(availablePoints / 500) * 500
        const maxSpendablePointsByTotal = Math.floor(cartTotal / 5) * 500
        return Math.min(maxSpendablePointsByBalance, maxSpendablePointsByTotal)
    }, [availablePoints, cartTotal, orderType, discounts])

    // Automatically cap pointsRedeemed if cart total changes or orderType changes
    useEffect(() => {
        if (pointsRedeemed > maxPointsRedeemable) {
            dispatch(OrderDetails.setPointsRedeemed(maxPointsRedeemable))
        }
        dispatch(OrderDetails.setPointsEarned(calculatedPointsEarned))
    }, [maxPointsRedeemable, calculatedPointsEarned, pointsRedeemed])

    const pointsDiscountValue = (pointsRedeemed / 500) * 5

    // Final order total calculation
    useEffect(() => {
        const baseTotal = cartTotal + SERVICE_FEE + (orderType === 'Delivery' && cartTotal < MIN_DELIVERY_SPEND?
                                                     DELIVERY_FEE :
                                                     0) - discounts
        const finalTotal = Math.max(0, baseTotal - pointsDiscountValue)
        dispatch(OrderDetails.setOrderTotal(finalTotal))
    }, [cartTotal, orderType, discounts, pointsDiscountValue, SERVICE_FEE, DELIVERY_FEE, MIN_DELIVERY_SPEND])

    const handleAddPoints = () => {
        if (pointsRedeemed + 500 <= maxPointsRedeemable) {
            dispatch(OrderDetails.setPointsRedeemed(pointsRedeemed + 500))
        }
    }

    const handleRemovePoints = () => {
        if (pointsRedeemed - 500 >= 0) {
            dispatch(OrderDetails.setPointsRedeemed(pointsRedeemed - 500))
        }
    }

    const initializePaymentSheet = async () => {
        setLoading(true)
        const checkoutRes = await ApiManager.loadCheckout(user.stripe_id, cartItems, orderType === 'Delivery', pointsRedeemed)
        if (!checkoutRes.success) {
            setLoading(false)
            Alert.alert('Payment Error', checkoutRes.error || 'Unable to start the payment. Please try again.')
            return false
        }
        const { paymentIntent, ephemeralKey } = checkoutRes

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
            console.log('error init payment: ', error)
            setLoading(false)
            Alert.alert('Payment Error', error.message)
            return false
        }
        return true
    }

    const openPaymentSheet = async () => {
        if (!(await initializePaymentSheet())) return
        const { error } = await presentPaymentSheet()
        if (error) {
            Alert.alert('Payment Error', error.message)
            setLoading(false)
        } else {
            finalizeOrderCreation()
        }
    }

    const finalizeOrderCreation = () => {
        if (orderType === 'Delivery') {
            const address = addresses.filter(address => address.id === deliveryAddress)[0]
            dispatch(OrderDetails.setDeliveryAddressFull(address))
            dispatch(OrderDetails.setDeliveryFee(DELIVERY_FEE))
        }
        dispatch(OrderDetails.setServiceFee(SERVICE_FEE))
        dispatch(OrderDetails.setDiscounts(discounts))
        navigation.dismiss()
        navigation.navigate('/order/preparing-order')
    }

    // Staff can pause new orders. Checked when checkout opens and again before anything is paid.
    // If the check itself fails, carry on: the server refuses paused orders before taking payment.
    const [ordersPaused, setOrdersPaused] = useState(false)

    const checkOrdersPaused = async () => {
        try {
            const res = await ApiManager.getAppData()
            const accepting = res.data?.find(item => item.data === 'Accepting Orders')
            const paused = accepting !== undefined && Number(accepting.value) === 0
            setOrdersPaused(paused)
            return paused
        } catch (err) {
            console.log('Failed to check if orders are paused', err)
            return false
        }
    }

    useEffect(() => {
        checkOrdersPaused()
    }, [])

    // Save a new or changed contact number to the customer's profile, which is where the
    // staff app reads it from. Returns false (and tells the user) if it couldn't be saved.
    const saveContactPhone = async () => {
        const phone = normalisePhone(contactPhone)
        if (phone === normalisePhone(user?.tel)) return true

        setLoading(true)
        const res = await ApiManager.updateCustomerDetails(user.customer_id, { tel: phone })
        setLoading(false)

        if (!res.success) {
            Alert.alert('Contact Number', 'We couldn\'t save your phone number. Please try again.')
            return false
        }
        updateUserData({ tel: phone })
        return true
    }

    const placeOrderPressed = async () => {
        if (!canPlaceOrder) return

        setLoading(true)
        const paused = await checkOrdersPaused()
        setLoading(false)
        if (paused) {
            Alert.alert('Orders Paused', 'Sorry, we are not taking new orders at the moment. Please try again later.')
            return
        }

        if (!(await saveContactPhone())) return

        // If points are being redeemed, validate with backend first
        if (pointsRedeemed > 0) {
            setLoading(true)
            const valRes = await ApiManager.validatePointsRedemption(user.customer_id, pointsRedeemed)
            setLoading(false)
            if (!valRes.success) {
                Alert.alert('Points Error', valRes.error || 'Unable to validate points redemption.')
                return
            }
        }

        if (orderPaymentMethod === 'CARD') {
            openPaymentSheet()
        } else {
            finalizeOrderCreation()
        }
    }

    const handleScroll = (event) => {
        const { layoutMeasurement, contentOffset, contentSize } = event.nativeEvent
        const paddingToBottom = 50
        const reachedBottom = layoutMeasurement.height + contentOffset.y >= contentSize.height - paddingToBottom
        setIsAtBottom(reachedBottom)
    }

    // Normally guests are stopped at the basket button (CartIcon); this covers any other route in.
    if (!user?.customer_id) {
        return (
            <View style={backgroundStyle} className="flex-1">
                <Header hasBack={true} title="Checkout"/>

                <View className="flex-1 items-center justify-center px-8">
                    <Icon name="person-outline" type="material" size={64} color={colors.text}/>
                    <Text style={textStyle} className="font-bold m-4 text-xl text-center">Sign in to place your order</Text>
                    <Text style={[textStyle, styles.subText]} className="text-center">
                        Go back and tap your basket to log in or create an account. Your basket will be saved.
                    </Text>
                </View>
            </View>
        )
    }

    if (totalCartItems === 0) {
        return (
            <View style={backgroundStyle} className="flex-1">
                <Header hasBack={true} title="Checkout"/>

                <View className="flex-1 items-center justify-center">
                    <Icon name="production-quantity-limits" size={64} color={colors.text}/>
                    <Text style={textStyle} className="font-bold m-4 text-xl">Cart Empty</Text>
                </View>
            </View>
        )
    }

    return (
        <View style={backgroundStyle} className="flex-1">
            <Header hasBack={true} title="Checkout"/>

            <ScrollView className="flex-1"
                        overScrollMode="never"
                        showsVerticalScrollIndicator={false}
                        onScroll={handleScroll}
                        scrollEventThrottle={16}>

                <View className="pb-6">

                    {/* ── Order Details Card ── */}
                    <View style={[{ backgroundColor: colors.card }, boxShadowLargeStyle, styles.card]}>
                        <View className="p-4 border-b" style={{ borderBottomColor: colors.border + '33' }}>
                            <View className="flex-row items-center gap-2 mb-1">
                                <Icon name="tune" type="material" size={20} color={colors.link}/>
                                <Text style={textStyle} className="text-lg font-bold">Order Options</Text>
                            </View>
                            <Text style={[textStyle, styles.subText]}>Select how you'd like to receive and pay
                                for your order.</Text>
                        </View>

                        <TouchableOpacity onPress={() => setShowOrderType(true)}
                                          style={[
                                              styles.row, {
                                                  borderBottomColor: colors.border + '22',
                                                  borderBottomWidth: 1
                                              }
                                          ]}>
                            <Text style={[textStyle, styles.rowLabel]}>Ordering for*</Text>
                            <View>
                                {orderType === '' || needsAddress? (
                                    <View style={[styles.requiredBadge, boxShadowLargeStyle]}>
                                        <Text style={styles.requiredText}>{needsAddress? 'SELECT ADDRESS' : 'SELECT'}</Text>
                                    </View>
                                ) : (
                                     <Text style={[textStyle, styles.rowValue]}>{orderType}</Text>
                                 )}
                            </View>
                        </TouchableOpacity>

                        <TouchableOpacity onPress={() => setShowOrderPayMethod(true)}
                                          style={[
                                              styles.row, {
                                                  borderBottomColor: colors.border + '22',
                                                  borderBottomWidth: 1
                                              }
                                          ]}>
                            <Text style={[textStyle, styles.rowLabel]}>Payment method*</Text>
                            <View>
                                {orderPaymentMethod === ''? (
                                    <View style={[styles.requiredBadge, boxShadowLargeStyle]}>
                                        <Text style={styles.requiredText}>SELECT</Text>
                                    </View>
                                ) : (
                                     <Text style={[textStyle, styles.rowValue]}>{orderPaymentMethod}</Text>
                                 )}
                            </View>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.row}
                                          onPress={() => {
                                              console.log(typeof orderTime)
                                              setShowOrderTime(true)
                                          }}>
                            <Text style={[textStyle, styles.rowLabel]}>Order time*</Text>
                            <View>
                                {orderTime === '' || orderTime === 'UNSELECTED'? (
                                    <View style={[styles.requiredBadge, boxShadowLargeStyle]}>
                                        <Text style={styles.requiredText}>SELECT</Text>
                                    </View>
                                ) : (
                                     <Text style={[textStyle, styles.rowValue]}>
                                         {isASAP? 'ASAP' : orderTime}
                                     </Text>
                                 )}
                            </View>
                        </TouchableOpacity>
                    </View>

                    {/* ── Contact Number Card ── */}
                    <View style={[{ backgroundColor: colors.card }, boxShadowLargeStyle, styles.card]} className="pb-4">
                        <View className="p-4 border-b" style={{ borderBottomColor: colors.border + '33' }}>
                            <View className="flex-row items-center gap-2 mb-1">
                                <Icon name="phone" type="material" size={20} color={colors.link}/>
                                <Text style={textStyle} className="text-lg font-bold">Contact Number*</Text>
                            </View>
                            <Text style={[textStyle, styles.subText]}>So the restaurant can contact you about this
                                order. It will be saved to your account.</Text>
                        </View>
                        <View className="px-4 pt-4">
                            <TextInput value={contactPhone}
                                       style={[
                                           styles.phoneInput, {
                                               backgroundColor: colors.background,
                                               color: colors.text
                                           }, insetShadowStyle
                                       ]}
                                       placeholder="e.g. 07700 900123"
                                       placeholderTextColor={colors.defaultText}
                                       onChangeText={setContactPhone}
                                       keyboardType="phone-pad"
                                       autoComplete="tel"
                                       textContentType="telephoneNumber"
                                       maxLength={20}
                            />
                            {contactPhone.length > 0 && !phoneValid && (
                                <Text style={[styles.notesCharCount, { color: '#b50202' }]}>
                                    Please enter a valid UK phone number
                                </Text>
                            )}
                        </View>
                    </View>

                    {/* ── Loyalty Points Card ── */}
                    <View style={[{ backgroundColor: colors.card }, boxShadowLargeStyle, styles.card]}>
                        <View className="p-4 border-b" style={{ borderBottomColor: colors.border + '33' }}>
                            <View className="flex-row items-center gap-2 mb-1">
                                <Icon name="star" type="material" size={20} color="#e5a93b"/>
                                <Text style={textStyle} className="text-lg font-bold">Loyalty Points</Text>
                            </View>
                            <Text style={[textStyle, styles.subText]}>Earn points on every order and redeem them
                                for discounts!</Text>
                        </View>

                        <View className="p-4"
                              style={{ borderBottomColor: colors.border + '22', borderBottomWidth: 1 }}>
                            <View className="flex-row justify-between items-center mb-2">
                                <Text style={[textStyle, styles.pointsLabel]}>Points to earn on this
                                    order:</Text>
                                <View style={styles.earnBadge}>
                                    <Text style={styles.earnBadgeText}>+{pointsEarned} pts</Text>
                                </View>
                            </View>

                            <View className="flex-row justify-between items-center">
                                <Text style={[textStyle, styles.pointsLabel]}>Your available balance:</Text>
                                <Text style={[textStyle, styles.balanceText]}>{availablePoints} pts</Text>
                            </View>
                        </View>

                        <View className="p-4 bg-opacity-5" style={{ backgroundColor: colors.link + '08' }}>
                            <Text style={[textStyle, styles.redeemTitle]}>Redeem Points (£5 off per 500
                                pts)</Text>

                            {availablePoints < 500? (
                                <Text style={[textStyle, styles.pointsHelper]}>You need at least 500 points to
                                    claim a discount.</Text>
                            ) : maxPointsRedeemable === 0? (
                                <Text style={[textStyle, styles.pointsHelper]}>Order total is too low to redeem
                                    points.</Text>
                            ) : (
                                    <View className="flex-row items-center justify-between mt-3">
                                        <View>
                                            <Text style={[textStyle, styles.redeemCountText]}>{pointsRedeemed} pts
                                                selected</Text>
                                            {pointsRedeemed > 0 && (
                                                <Text
                                                    style={styles.redeemSaveText}>-£{pointsDiscountValue.toFixed(2)} discount</Text>
                                            )}
                                        </View>

                                        <View className="flex-row items-center gap-3">
                                            <TouchableOpacity onPress={handleRemovePoints}
                                                              disabled={pointsRedeemed <= 0}
                                                              className="rounded-full p-2"
                                                              style={{
                                                                  backgroundColor: pointsRedeemed <= 0?
                                                                                   colors.border + '44' :
                                                                                   colors.link
                                                              }}>
                                                <Icon name="remove" size={20} color="#fff"/>
                                            </TouchableOpacity>
                                            <Text
                                                style={[textStyle, styles.stepperValue]}>{pointsRedeemed / 500}</Text>
                                            <TouchableOpacity onPress={handleAddPoints}
                                                              disabled={pointsRedeemed >= maxPointsRedeemable}
                                                              className="rounded-full p-2"
                                                              style={{
                                                                  backgroundColor: pointsRedeemed >= maxPointsRedeemable?
                                                                                   colors.border + '44' :
                                                                                   colors.link
                                                              }}>
                                                <Icon name="add" size={20} color="#fff"/>
                                            </TouchableOpacity>
                                        </View>
                                    </View>
                                )}
                        </View>
                    </View>

                    {/* ── Your Order Card ── */}
                    <View style={[{ backgroundColor: colors.card }, boxShadowLargeStyle, styles.card]}>
                        <View className="p-4 border-b" style={{ borderBottomColor: colors.border + '33' }}>
                            <View className="flex-row items-center gap-2 mb-1">
                                <Icon name="shopping-bag" type="material" size={20} color={colors.link}/>
                                <Text style={textStyle} className="text-lg font-bold">Your Order</Text>
                            </View>
                            <Text style={[textStyle, styles.subText]}>Review your items before
                                confirming.</Text>
                        </View>

                        <View className="py-2">
                            {groupedItems.map((dish, index) => (
                                <View key={index} className="flex-row items-center px-4 py-2.5 gap-3">
                                    <View style={[styles.qtyBadge, { backgroundColor: colors.link + '22' }]}>
                                        <Text
                                            style={[styles.qtyText, { color: colors.link }]}>{dish.quantity}x</Text>
                                    </View>
                                    <Text style={[textStyle, styles.dishName]}>{dish.name}</Text>
                                    <Text style={[textStyle, styles.dishPrice]}>£{dish.price.toFixed(2)}</Text>
                                    <TouchableOpacity onPress={() => dispatch(removeFromCart({ id: dish.id }))}
                                                      style={[
                                                          styles.removeBtn,
                                                          { backgroundColor: colors.danger + '22' }
                                                      ]}>
                                        <Icon name="close" size={16} color={colors.danger}/>
                                    </TouchableOpacity>
                                </View>
                            ))}
                        </View>
                    </View>

                    {/* ── Order Notes Card ── */}
                    <View style={[{ backgroundColor: colors.card }, boxShadowLargeStyle, styles.card]} className="pb-4">
                        <View className="p-4 border-b" style={{ borderBottomColor: colors.border + '33' }}>
                            <View className="flex-row items-center gap-2 mb-1">
                                <Icon name="edit-note" type="material" size={20} color={colors.link}/>
                                <Text style={textStyle} className="text-lg font-bold">Order Notes</Text>
                            </View>
                            <Text style={[textStyle, styles.subText]}>Any special requests or allergy
                                information.</Text>
                        </View>
                        <View className="px-4 pt-4">
                            <TextInput value={orderNotes}
                                       style={[
                                           styles.notesInput, {
                                               backgroundColor: colors.background,
                                               color: colors.text,
                                               border: 0
                                           }, insetShadowStyle
                                       ]}
                                       placeholder="e.g. No onions, extra spicy, ring doorbell…"
                                       placeholderTextColor={colors.defaultText}
                                       onChangeText={(text) => dispatch(OrderDetails.setOrderNotes(text))}
                                       multiline
                                       numberOfLines={3}
                                       textAlignVertical="top"
                                       maxLength={250}
                            />
                            <Text style={[styles.notesCharCount, { color: colors.defaultText }]}>
                                {orderNotes.length}/250
                            </Text>
                        </View>
                        {orderType === 'Delivery' && deliveryNotes && deliveryNotes.length > 0 && (
                            <View className="px-4">
                                <Text style={textStyle} className="text-lg font-bold ml-2">Delivery Notes</Text>
                                <Text style={textStyle} className="text-xs opacity-60 ml-2 py-1">(Filled from
                                    address form)</Text>
                                <TextInput
                                    style={[
                                        styles.notesInput, insetShadowStyle, {
                                            backgroundColor: colors.background,
                                            color: colors.text,
                                        }
                                    ]}
                                    placeholder="e.g. Doorbell broken, please knock loudly, need to walk up footpath…"
                                    placeholderTextColor={colors.defaultText}
                                    value={deliveryNotes}
                                    multiline
                                    numberOfLines={3}
                                    textAlignVertical="top"
                                    maxLength={250}
                                />
                                <Text style={[styles.notesCharCount, { color: colors.defaultText }]}>
                                    {orderNotes.length}/250
                                </Text>
                            </View>
                        )}
                    </View>

                    {/* ── Summary & Totals Card ── */}
                    <View style={[{ backgroundColor: colors.card }, boxShadowLargeStyle, styles.card]}>
                        <View className="p-4 gap-2.5">
                            <View className="flex-row justify-between items-center">
                                <Text style={[textStyle, styles.summaryLabel]}>Subtotal</Text>
                                <Text style={[textStyle, styles.summaryValue]}>£{cartTotal.toFixed(2)}</Text>
                            </View>

                            {discounts > 0 && (
                                <View className="flex-row justify-between items-center">
                                    <Text style={[textStyle, styles.summaryLabel]}>Cash on Collection
                                        Discount</Text>
                                    <Text
                                        style={[textStyle, styles.summaryValue]}>-£{discounts.toFixed(2)}</Text>
                                </View>
                            )}

                            {pointsRedeemed > 0 && (
                                <View className="flex-row justify-between items-center">
                                    <Text style={[textStyle, styles.summaryLabel]}>
                                        Redeemed Points{'\n'}
                                        <Text className="text-xs opacity-50">({pointsRedeemed} pts)</Text>
                                    </Text>
                                    <Text style={{
                                        backgroundColor: '#F6AF2A44',
                                        borderColor: '#F6AF2A',
                                        color: '#F6AF2A'
                                    }}
                                          className="py-1 px-2 rounded-md border">
                                        -£{pointsDiscountValue.toFixed(2)}
                                    </Text>
                                </View>
                            )}


                            {orderType === 'Delivery' && (
                                <View className="flex-row justify-between items-center">
                                    <Text style={[textStyle, styles.summaryLabel]}>Delivery Fee</Text>
                                    <Text style={[textStyle, styles.summaryValue]}>
                                        {(cartTotal) > MIN_DELIVERY_SPEND? 'FREE' : `£${DELIVERY_FEE.toFixed(2)}`}
                                    </Text>
                                </View>
                            )}

                            <View className="flex-row justify-between items-center">
                                <Text style={[textStyle, styles.summaryLabel]}>Service Fee</Text>
                                <Text style={[textStyle, styles.summaryValue]}>£{SERVICE_FEE.toFixed(2)}</Text>
                            </View>

                            <View className="my-1 border-b"
                                  style={{ borderBottomColor: colors.border + '33' }}/>

                            <View className="flex-row justify-between items-center py-1">
                                <Text style={[textStyle, styles.totalTitle]}>Order Total</Text>
                                <Text style={[textStyle, styles.totalAmount]}>£{orderTotal.toFixed(2)}</Text>
                            </View>

                            {ordersPaused && (
                                <Text style={textStyle} className="mt-2 text-center font-semibold">
                                    We are not taking new orders at the moment. Please try again later.
                                </Text>
                            )}

                            <View className="mt-2">
                                <LoadingButton onPress={placeOrderPressed}
                                               loading={loading}
                                               active={canPlaceOrder}
                                               style={{ backgroundColor: colors.primary }}
                                               text="Place Order"
                                />
                            </View>
                        </View>
                    </View>

                </View>
            </ScrollView>

            {/* ── Scroll Indicator Overlay ── */}
            {!isAtBottom && (
                <View style={[styles.scrollIndicatorContainer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
                    <TouchableOpacity style={[
                        styles.scrollIndicatorPill, {
                            backgroundColor: colors.card,
                            borderColor: colors.border + '33'
                        }, shadowStyle
                    ]}
                                      onPress={() => setIsAtBottom(true)} // visual cue can be dismissed
                                      activeOpacity={0.9}>
                        <Icon name="keyboard-arrow-down" type="material" size={20} color={colors.link}/>
                        <Text style={[textStyle, styles.scrollIndicatorText]}>Scroll down to Place Order</Text>
                        <Icon name="keyboard-arrow-down" type="material" size={20} color={colors.link}/>
                    </TouchableOpacity>
                </View>
            )}

            {/* ── Modals ── */}
            {(showOrderPayMethod || showOrderTime || showOrderType) && (
                <View style={{ opacity: 0.6 }} className="w-full h-full bg-black absolute z-50 top-0 left-0"/>
            )}

            {/* Order Type Modal */}
            <Modal visible={showOrderType} animationType="slide" transparent={true}
                   onRequestClose={() => setShowOrderType(false)}>
                <View className="flex-1">
                    <TouchableOpacity className="z-50 flex-1" onPress={() => { setShowOrderType(false) }}/>
                    <View style={[
                        {
                            paddingBottom: Math.max(insets.bottom, 16),
                            backgroundColor: colors.background
                        }, styles.modalContainer, shadowStyle
                    ]}>
                        <View style={styles.modalDragHandleContainer}>
                            <View style={[styles.modalDragHandle, { backgroundColor: colors.border + '66' }]}/>
                        </View>
                        <View className="flex-row justify-between items-center px-6 py-4 border-b"
                              style={{ borderBottomColor: colors.border + '22' }}>
                            <Text style={textStyle} className="text-xl font-bold">Order Type</Text>
                            <TouchableOpacity
                                style={[styles.modalCloseBtn, { backgroundColor: colors.border + '22' }]}
                                onPress={() => setShowOrderType(false)}>
                                <Icon name="close" color={colors.text} size={20}/>
                            </TouchableOpacity>
                        </View>
                        <View className="px-4 pt-2">
                            <CheckoutDetailsForm addresses={addresses}
                                                 loadAddresses={loadAddresses}
                                                 loading={loading}
                                                 setLoading={setLoading}/>
                        </View>

                    </View>
                </View>
            </Modal>

            {/* Order Time Modal */}
            <Modal visible={showOrderTime} animationType="slide" transparent={true}
                   onRequestClose={() => setShowOrderTime(false)}>
                <View className="flex-1">
                    <TouchableOpacity className="z-50 flex-1" onPress={() => { setShowOrderTime(false) }}/>
                    <View style={[
                        {
                            paddingBottom: Math.max(insets.bottom, 16),
                            backgroundColor: colors.background
                        }, styles.modalContainer, shadowStyle
                    ]}>
                        <View style={styles.modalDragHandleContainer}>
                            <View style={[styles.modalDragHandle, { backgroundColor: colors.border + '66' }]}/>
                        </View>
                        <View className="flex-row justify-between items-center px-6 py-4 border-b"
                              style={{ borderBottomColor: colors.border + '22' }}>
                            <Text style={textStyle} className="text-xl font-bold">Select Time</Text>
                            <TouchableOpacity
                                style={[styles.modalCloseBtn, { backgroundColor: colors.border + '22' }]}
                                onPress={() => setShowOrderTime(false)}>
                                <Icon name="close" color={colors.text} size={20}/>
                            </TouchableOpacity>
                        </View>
                        <View className="py-4 px-6" style={{ backgroundColor: colors.background }}>
                            <View style={[
                                styles.pickerWrapper, {
                                    backgroundColor: colors.card,
                                    borderColor: colors.border + '22'
                                }
                            ]}>
                                {/* Android's native picker ignores touches inside a Modal, so list the times instead */}
                                {Platform.OS === 'android'? (
                                    <ScrollView style={{ maxHeight: 320 }}>
                                        {orderTimes.map((time, index) => {
                                            const selected = time.value === orderTime
                                            return (
                                                <TouchableOpacity key={time.value}
                                                                  accessibilityRole="radio"
                                                                  accessibilityState={{ checked: selected }}
                                                                  onPress={() => {
                                                                      selectOrderTime(time.value, index === 0)
                                                                      setShowOrderTime(false)
                                                                  }}
                                                                  style={[styles.timeRow, { borderBottomColor: colors.border + '22' }]}>
                                                    <Text style={[textStyle, styles.rowLabel]}>{time.label}</Text>
                                                    <Icon name={selected? 'check-circle' : 'radio-button-unchecked'}
                                                          type="material"
                                                          color={selected? colors.link : colors.border + '66'}
                                                          size={22}/>
                                                </TouchableOpacity>
                                            )
                                        })}
                                    </ScrollView>
                                ) : (
                                    <Picker selectedValue={orderTime}
                                            prompt="Please select a time"
                                            itemStyle={{ color: colors.text, fontSize: 16, fontWeight: '600' }}
                                            style={{ color: colors.text, fontSize: 16, fontWeight: '600' }}
                                            dropdownIconColor={colors.text}
                                            onValueChange={(itemValue, itemIndex) => {
                                                if (itemValue !== 'UNSELECTED') {
                                                    selectOrderTime(itemValue, itemIndex === 1)
                                                }
                                            }}>
                                        <Picker.Item label="" value="UNSELECTED" enabled={false}/>
                                        {orderTimes.map((time, index) => (
                                            <Picker.Item key={index} label={time.label} value={time.value}/>
                                        ))}
                                    </Picker>
                                )}
                            </View>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Payment Method Modal */}
            <Modal visible={showOrderPayMethod} animationType="slide" transparent={true}
                   onRequestClose={() => setShowOrderPayMethod(false)}>
                <View className="flex-1">
                    <TouchableOpacity className="z-50 flex-1" onPress={() => { setShowOrderPayMethod(false) }}/>
                    <View style={[
                        {
                            paddingBottom: Math.max(insets.bottom, 16),
                            backgroundColor: colors.background
                        }, styles.modalContainer, shadowStyle
                    ]}>
                        <View style={styles.modalDragHandleContainer}>
                            <View style={[styles.modalDragHandle, { backgroundColor: colors.border + '66' }]}/>
                        </View>
                        <View className="flex-row justify-between items-center px-6 py-4 border-b"
                              style={{ borderBottomColor: colors.border + '22' }}>
                            <Text style={textStyle} className="text-xl font-bold">Select Payment Method</Text>
                            <TouchableOpacity style={[styles.modalCloseBtn, { backgroundColor: colors.border + '22' }]}
                                              onPress={() => setShowOrderPayMethod(false)}>
                                <Icon name="close" color={colors.text} size={20}/>
                            </TouchableOpacity>
                        </View>
                        <View className="p-6 gap-3">
                            <TouchableOpacity
                                style={[
                                    styles.paymentMethodCard, {
                                        backgroundColor: colors.card,
                                        borderColor: orderPaymentMethod === 'CASH'?
                                                     colors.link + '33' :
                                                     colors.border + '88'
                                    }
                                ]}
                                onPress={() => dispatch(OrderDetails.setPaymentMethod('CASH'))}
                                activeOpacity={0.8}>
                                <View className="flex-row items-center gap-3">
                                    <View
                                        style={[
                                            styles.paymentIconBg,
                                            {
                                                backgroundColor: orderPaymentMethod === 'CASH'?
                                                                 colors.link + '15' :
                                                                 colors.border + '15'
                                            }
                                        ]}>
                                        <Icon name="payments" type="material" size={24}
                                              color={orderPaymentMethod === 'CASH'? colors.link : colors.text}/>
                                    </View>
                                    <View>
                                        <Text style={[textStyle, styles.paymentMethodTitle]}>CASH</Text>
                                        <Text style={[textStyle, styles.paymentMethodSub]}>Pay with cash upon
                                            receipt</Text>
                                    </View>
                                </View>
                                <Icon
                                    name={orderPaymentMethod === 'CASH'? 'check-circle' : 'radio-button-unchecked'}
                                    type="material"
                                    color={orderPaymentMethod === 'CASH'? colors.link : colors.border + '66'}
                                    size={24}/>
                            </TouchableOpacity>

                            <TouchableOpacity activeOpacity={0.8}
                                              style={[
                                                  styles.paymentMethodCard, {
                                                      backgroundColor: colors.card,
                                                      borderColor: orderPaymentMethod === 'CARD'?
                                                                   colors.link + '33' :
                                                                   colors.border + '88'
                                                  }
                                              ]}
                                              onPress={() => dispatch(OrderDetails.setPaymentMethod('CARD'))}>
                                <View className="flex-row items-center gap-3">
                                    <View style={[
                                        styles.paymentIconBg,
                                        {
                                            backgroundColor: orderPaymentMethod === 'CARD'?
                                                             colors.link + '15' :
                                                             colors.border + '15'
                                        }
                                    ]}>
                                        <Icon name="credit-card" type="material" size={24}
                                              color={orderPaymentMethod === 'CARD'? colors.link : colors.text}/>
                                    </View>
                                    <View>
                                        <Text style={[textStyle, styles.paymentMethodTitle]}>CARD</Text>
                                        <Text style={[textStyle, styles.paymentMethodSub]}>Pay securely via
                                            Stripe</Text>
                                    </View>
                                </View>
                                <Icon name={orderPaymentMethod === 'CARD'? 'check-circle' : 'radio-button-unchecked'}
                                      type="material"
                                      color={orderPaymentMethod === 'CARD'? colors.link : colors.border + '66'}
                                      size={24}/>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Loading Overlay */}
            {loading && (
                <View className="absolute left-0 top-0 w-full h-full flex items-center justify-center z-50">
                    <View className="absolute left-0 top-0 w-full h-full opacity-50 bg-black"/>
                    <ActivityIndicator size="large" color="white"/>
                </View>
            )}

        </View>
    )
}

const styles = StyleSheet.create({
    card: {
        marginHorizontal: 16,
        marginTop: 16,
        borderRadius: 20,
        overflow: 'hidden'
    },
    subText: {
        fontSize: 13,
        opacity: 0.6,
        marginTop: 2
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 14
    },
    rowLabel: {
        fontSize: 15,
        fontWeight: '600'
    },
    rowValue: {
        fontSize: 15,
        fontWeight: '700'
    },
    requiredBadge: {
        backgroundColor: '#dc2626',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 6
    },
    requiredText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: 'bold'
    },

    // Points styles
    pointsLabel: {
        fontSize: 14,
        fontWeight: '500'
    },
    earnBadge: {
        backgroundColor: '#e5a93b22',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#e5a93b'
    },
    earnBadgeText: {
        color: '#e5a93b',
        fontWeight: 'bold',
        fontSize: 13
    },
    balanceText: {
        fontSize: 16,
        fontWeight: 'bold'
    },
    redeemTitle: {
        fontSize: 15,
        fontWeight: 'bold',
        marginBottom: 4
    },
    pointsHelper: {
        fontSize: 13,
        opacity: 0.6,
        marginTop: 2
    },
    redeemCountText: {
        fontSize: 15,
        fontWeight: '600'
    },
    redeemSaveText: {
        color: '#e5a93b',
        fontWeight: 'bold',
        fontSize: 13,
        marginTop: 2
    },
    stepperBtn: {
        width: 36,
        height: 36,
        borderRadius: 18,
        alignItems: 'center',
        justify: 'center'
    },
    stepperValue: {
        fontSize: 18,
        fontWeight: 'bold',
        minWidth: 24,
        textAlign: 'center'
    },

    // Order items
    qtyBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8
    },
    qtyText: {
        fontWeight: 'bold',
        fontSize: 13
    },
    dishName: {
        flex: 1,
        fontSize: 15,
        fontWeight: '600'
    },
    dishPrice: {
        fontSize: 14,
        fontWeight: '600'
    },
    removeBtn: {
        padding: 6,
        borderRadius: 12
    },

    // Summary
    summaryLabel: {
        fontSize: 14,
        opacity: 0.8
    },
    summaryValue: {
        fontSize: 15,
        fontWeight: '600'
    },
    totalTitle: {
        fontSize: 18,
        fontWeight: 'bold'
    },
    totalAmount: {
        fontSize: 22,
        fontWeight: '900'
    },

    // Order notes
    notesInput: {
        borderRadius: 14,
        paddingHorizontal: 14,
        paddingTop: 12,
        paddingBottom: 12,
        fontSize: 14,
        minHeight: 80,
        lineHeight: 20
    },
    phoneInput: {
        borderRadius: 14,
        paddingHorizontal: 14,
        paddingVertical: 12,
        fontSize: 16
    },
    notesCharCount: {
        fontSize: 11,
        textAlign: 'right',
        marginTop: 6,
        opacity: 0.5
    },

    // Scroll Indicator
    scrollIndicatorContainer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        alignItems: 'center',
        justifyContent: 'center',
        pointerEvents: 'box-none',
        paddingVertical: 12
    },
    scrollIndicatorPill: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 24,
        borderWidth: 1
    },
    scrollIndicatorText: {
        fontSize: 14,
        fontWeight: '700'
    },

    // Modal styling
    modalContainer: {
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        borderWidth: 1,
        borderColor: 'rgba(150, 150, 150, 0.2)',
        overflow: 'hidden'
    },
    modalDragHandleContainer: {
        alignItems: 'center',
        paddingTop: 12,
        paddingBottom: 4
    },
    modalDragHandle: {
        width: 40,
        height: 4,
        borderRadius: 2
    },
    modalCloseBtn: {
        width: 32,
        height: 32,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center'
    },
    pickerWrapper: {
        borderRadius: 16,
        borderWidth: 1,
        overflow: 'hidden'
    },
    timeRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 14,
        borderBottomWidth: 1
    },
    paymentMethodCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 16,
        borderRadius: 20,
        borderWidth: 1
    },
    paymentIconBg: {
        width: 48,
        height: 48,
        borderRadius: 24,
        alignItems: 'center',
        justifyContent: 'center'
    },
    paymentMethodTitle: {
        fontSize: 16,
        fontWeight: '700',
        marginBottom: 2
    },
    paymentMethodSub: {
        fontSize: 13,
        opacity: 0.6
    }
})