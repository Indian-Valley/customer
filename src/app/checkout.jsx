import ApiManager from '@/src/apiManager/apiManager'
import DeliveryChoice from '@/src/components/checkout/DeliveryChoice'
import OrderFailed from '@/src/components/checkout/OrderFailed'
import OrderPlaced from '@/src/components/checkout/OrderPlaced'
import PointsChoice, { POINTS_STEP } from '@/src/components/checkout/PointsChoice'
import SendingOrder from '@/src/components/checkout/SendingOrder'
import TimeChoice from '@/src/components/checkout/TimeChoice'
import { BasketLines } from '@/src/components/menu/Basket'
import Costs from '@/src/components/orders/Costs'
import Button from '@/src/components/ui/Button'
import Card, { Hairline } from '@/src/components/ui/Card'
import { ChoiceTile } from '@/src/components/ui/Choice'
import { Empty, Notice } from '@/src/components/ui/Feedback'
import Field from '@/src/components/ui/Field'
import Header from '@/src/components/ui/Header/Header'
import { ClockStrip, PageScroll } from '@/src/components/ui/Screen'
import Text from '@/src/components/ui/Text'
import { PAYMENT_RETURN_URL } from '@/src/constants'
import { useAuth } from '@/src/contexts/AuthContexts'
import { ColumnArea, spaceBelow, useLayout } from '@/src/contexts/LayoutContext'
import { useTheme } from '@/src/contexts/ThemeContext'
import useWallet from '@/src/hooks/useWallet'
import { emptyCart, numCartItems, selectCartItems, selectCartLines, selectCartTotal } from '@/src/slices/cartSlice'
import * as OrderDetails from '@/src/slices/orderDetailsSlice'
import { get } from '@/src/storage'
import { showDialog } from '@/src/utils/dialog'
import { collectionOffer } from '@/src/utils/offers'
import { money, pence } from '@/src/utils/orders'
import { OPENING_TIME, orderTimes } from '@/src/utils/orderTimes'
import { paymentSheetAppearance, walletOptions } from '@/src/utils/paymentSheet'
import { isValidPhone, normalisePhone } from '@/src/utils/phone'

import { useStripe } from '@stripe/stripe-react-native'
import { Stack, useRouter } from 'expo-router'
import { useEffect, useMemo, useState } from 'react'
import { AccessibilityInfo, BackHandler, Keyboard, Linking, ScrollView, StyleSheet, View } from 'react-native'
import Animated, { FadeIn } from 'react-native-reanimated'
import { useDispatch, useSelector } from 'react-redux'

const SUMMARY_WIDTH = 350

// Its message is shown to the customer. Any other error is most likely their connection.
class OrderProblem extends Error {}

const ANNOUNCEMENTS = {
    sending: 'Placing your order',
    placed: 'Thank you! We\'ve got your order.',
    failed: 'Your order didn\'t go through'
}

export default function CheckoutScreen() {

    const { user, updateUserData } = useAuth()
    const { backgroundStyle } = useTheme()
    const dispatch = useDispatch()
    const router = useRouter()
    const basketCount = useSelector(numCartItems)

    // Once the customer places the order it's sent, and how that's going takes over the screen. The
    // form stays underneath, so "Try again" goes back to it just as it was.
    const [stage, setStage] = useState('form') // then 'sending', then 'placed' or 'failed'
    const [details, setDetails] = useState(null)
    const [busy, setBusy] = useState(false)

    useEffect(() => {
        if (ANNOUNCEMENTS[stage]) AccessibilityInfo.announceForAccessibility(ANNOUNCEMENTS[stage])
    }, [stage])

    // Leaving halfway through a payment would hide whether the order went through.
    useEffect(() => {
        if (!busy) return
        const subscription = BackHandler.addEventListener('hardwareBackPress', () => true)
        return () => subscription.remove()
    }, [busy])

    const refreshPoints = async () => {
        try {
            const res = await ApiManager.getCustomerDetails(user.id)
            if (res.success) updateUserData({ points_balance: res.data.points_balance })
        } catch (err) {
            console.log('Failed to refresh points', err)
        }
    }

    // `details` has the order as the server wants it, and what else to show once it's placed.
    const sendOrder = async details => {
        setDetails(details)
        setStage('sending')
        try {
            const res = await ApiManager.newOrder(details.order)
            if (!res?.success) throw new Error(res?.error)
        } catch (err) {
            console.log('Failed to place the order', err)
            setStage('failed')
            return
        }
        setStage('placed')
        dispatch(emptyCart())
        dispatch(OrderDetails.resetOrderDetails())
        refreshPoints()
    }

    const goHome = () => router.dismissTo('/home')

    // Guests are normally asked to sign in at the basket (useCheckout); this covers any other route in.
    const problem = !user?.customer_id? { icon: 'account-outline', title: 'Sign in to place your order', text: 'We\'ll keep your basket for you.', action: { title: 'Log in', onPress: () => router.push('/login') } } :
                    basketCount === 0? { icon: 'basket-outline', title: 'Your basket is empty', text: 'Add something from the menu first.', action: { title: 'Back to the menu', onPress: () => router.back() } } :
                    null

    return (
        <View style={[styles.fill, backgroundStyle]}>
            {/* No swiping back once it's on its way, for the same reason. */}
            <Stack.Screen options={{ gestureEnabled: stage === 'form' && !busy }}/>

            <View style={styles.fill} aria-hidden={stage !== 'form'}>
                <Header title="Checkout" hasBack backPress={busy? () => {} : undefined}/>
                {problem? <Empty {...problem} style={styles.fill}/> : <Checkout busy={busy} setBusy={setBusy} refreshPoints={refreshPoints} onPlace={sendOrder}/>}
            </View>

            {stage !== 'form' && (
                <Animated.View entering={FadeIn} style={[StyleSheet.absoluteFill, backgroundStyle]}>
                    <Animated.View key={stage} entering={FadeIn} style={styles.fill}>
                        {stage === 'sending'? <SendingOrder/> :
                         stage === 'placed'? <OrderPlaced {...details} onLeave={goHome}/> :
                         <OrderFailed paidByCard={details.order.payment_method === 'CARD'}
                                      onRetry={() => setStage('form')}
                                      onLeave={goHome}/>}
                    </Animated.View>
                </Animated.View>
            )}
            <ClockStrip/>
        </View>
    )
}

/** `onPlace` gets the finished order, after any card payment, and resolves once it has been sent. */
function Checkout({ busy, setBusy, refreshPoints, onPlace }) {

    const { dark, colors } = useTheme()
    const { insets, wide, gutter } = useLayout()
    const { user, updateUserData } = useAuth()
    const { initPaymentSheet, presentPaymentSheet, handleURLCallback } = useStripe()
    const wallet = useWallet()
    const dispatch = useDispatch()

    const cartItems = useSelector(selectCartItems)
    const lines = useSelector(selectCartLines)
    const subtotal = pence(useSelector(selectCartTotal))

    const type = useSelector(OrderDetails.selectOrderType) // '', 'Delivery' or 'Collection'
    const payment = useSelector(OrderDetails.selectPaymentMethod) // '', 'CASH' or 'CARD'
    const chosenAddress = useSelector(OrderDetails.selectDeliveryAddress)
    const chosenPoints = useSelector(OrderDetails.selectPointsRedeemed)
    const isASAP = useSelector(OrderDetails.selectIsASAP)
    const chosenTime = useSelector(OrderDetails.selectOrderTime)
    const orderNotes = useSelector(OrderDetails.selectOrderNotes)

    const isDelivery = type === 'Delivery'

    // ── Fees ──

    const [fees, setFees] = useState({ service: 0.5, delivery: 2.5, freeDeliveryFrom: 15 })

    useEffect(() => {
        const loadFees = async () => {
            const [service, delivery, freeDeliveryFrom] = await Promise.all(['Service Fee', 'Delivery Fee', 'Minimum Delivery'].map(get))
            setFees(usual => ({
                service: Number(service ?? usual.service),
                delivery: Number(delivery ?? usual.delivery),
                freeDeliveryFrom: Number(freeDeliveryFrom ?? usual.freeDeliveryFrom)
            }))
        }
        loadFees()
    }, [])

    // ── Time ──

    // Kept up to date, so "as soon as possible" is still right after a while on this page.
    const [times, setTimes] = useState(() => orderTimes())
    useEffect(() => {
        const timer = setInterval(() => setTimes(orderTimes()), 30_000)
        return () => clearInterval(timer)
    }, [])

    const laterTime = !isASAP && times.later.includes(chosenTime)? chosenTime : null

    const chooseTime = (asap, time) => {
        dispatch(OrderDetails.setIsASAP(asap))
        dispatch(OrderDetails.setOrderTime(time))
    }

    // ── Address ──

    const [addresses, setAddresses] = useState(null) // null until loaded

    const loadAddresses = async () => {
        const res = await ApiManager.getCustomerAddress(user.customer_id).catch(error => ({ success: false, error }))
        if (!res.success) console.log('Failed to load addresses', res.error)
        setAddresses(current => res.success? res.data : current ?? [])
    }

    useEffect(() => { loadAddresses() }, [user.customer_id])

    const address = addresses?.find(({ id }) => id === chosenAddress)
        ?? addresses?.find(({ id }) => id === user.default_address)
        ?? addresses?.[0]

    // Directions are saved with the address, and can be changed for just this order.
    const [directions, setDirections] = useState({})
    const deliveryNotes = isDelivery && address? directions[address.id] ?? address.delivery_notes ?? '' : ''

    // ── Contact number: optional at sign-up (App Store 5.1.1(v)) but needed to fulfil an order ──

    const [phone, setPhone] = useState(user.tel ?? '')
    const phoneValid = isValidPhone(phone)

    // ── Totals ──

    const offer = collectionOffer(cartItems)
    const discount = type === 'Collection' && payment === 'CASH'? offer.discount : 0
    const deliveryFee = isDelivery && subtotal < fees.freeDeliveryFrom? fees.delivery : 0

    const balance = user.points_balance ?? 0
    const mostPoints = Math.min(Math.floor(balance / POINTS_STEP), Math.floor(subtotal / 5)) * POINTS_STEP
    const points = Math.min(chosenPoints, mostPoints)
    const pointsEarned = Math.floor(subtotal) * 10

    const total = pence(Math.max(0, subtotal + fees.service + deliveryFee - discount - points / 100))

    const costs = [
        ['Subtotal', subtotal],
        isDelivery && ['Delivery', deliveryFee || 'Free'],
        ['Service fee', fees.service],
        discount > 0 && [offer.hasSetMeal? '10% off, except set meals' : '10% off for cash on collection', discount, true],
        points > 0 && ['Rewards points', points / 100, true]
    ].filter(Boolean)

    // ── Placing the order ──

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

    useEffect(() => { checkOrdersPaused() }, [])

    // The server rejects a delivery without an address, and by then a card has been charged.
    const missing = useMemo(() => {
        if (ordersPaused) return 'We\'re not taking orders at the moment'
        if (type === '') return 'Choose delivery or collection'
        if (isDelivery && !address) return 'Add your delivery address'
        if (!isASAP && !laterTime) return 'Choose a time'
        if (payment === '') return 'Choose how to pay'
        if (!phoneValid) return 'Enter your phone number'
        return null
    }, [ordersPaused, type, isDelivery, address, isASAP, laterTime, payment, phoneValid])

    // Saves a new or changed number to the customer's profile, which is where the staff app reads it.
    const savePhone = async () => {
        const tel = normalisePhone(phone)
        if (tel === normalisePhone(user.tel)) return
        const res = await ApiManager.updateCustomerDetails(user.customer_id, { tel })
        if (!res.success) throw new OrderProblem('We couldn\'t save your phone number. Please try again.')
        updateUserData({ tel })
    }

    // Stripe closes the bank's page and carries on when it hears the customer is back from it.
    useEffect(() => {
        const subscription = Linking.addEventListener('url', ({ url }) => {
            if (url.startsWith(PAYMENT_RETURN_URL)) handleURLCallback(url)
        })
        return () => subscription.remove()
    }, [handleURLCallback])

    // Resolves to false if the customer closes the payment sheet.
    const takePayment = async () => {
        const checkout = await ApiManager.loadCheckout(user.stripe_id, cartItems, isDelivery, points)
        if (!checkout.success) {
            console.log('Failed to start the payment', checkout.error)
            throw new OrderProblem('We couldn\'t start the payment. Please try again.')
        }

        const { error } = await initPaymentSheet({
            merchantDisplayName: 'Indian Valley',
            style: dark? 'alwaysDark' : 'alwaysLight',
            appearance: paymentSheetAppearance(colors),
            customerId: user.stripe_id,
            customerEphemeralKeySecret: checkout.ephemeralKey,
            paymentIntentClientSecret: checkout.paymentIntent,
            allowsDelayedPaymentMethods: false,
            defaultBillingDetails: { address: { country: 'GB' } },
            returnURL: PAYMENT_RETURN_URL,
            ...walletOptions(checkout.publishableKey)
        })
        if (error) throw new OrderProblem(error.localizedMessage ?? error.message)

        const { error: paymentError } = await presentPaymentSheet()
        if (paymentError?.code === 'Canceled') return false
        if (paymentError) throw new OrderProblem(paymentError.localizedMessage ?? paymentError.message)
        return true
    }

    const placeOrder = async () => {
        Keyboard.dismiss()
        setBusy(true)
        try {
            if (await checkOrdersPaused()) return
            await savePhone()

            if (points > 0) {
                const res = await ApiManager.validatePointsRedemption(user.customer_id, points)
                if (!res.success) {
                    refreshPoints()
                    throw new OrderProblem('You don\'t have that many points any more. Please check your total and try again.')
                }
            }

            if (payment === 'CARD' && !(await takePayment())) return

            const notes = [orderNotes, deliveryNotes].map(text => text.trim()).filter(Boolean).join('\n\n')

            await onPlace({
                order: {
                    customer_name: [user.first_names, user.last_name].filter(Boolean).join(' ') || 'Customer',
                    customer_id: user.customer_id,
                    items: lines.map(({ id, name, quantity, price }) => ({ id: String(id), name, quantity, price })),
                    subtotal,
                    total_price: total,
                    is_delivery: isDelivery,
                    is_asap: isASAP,
                    target_time: laterTime ?? times.asap,
                    payment_method: payment,
                    delivery_address: isDelivery? address.id : null,
                    notes: notes || null,
                    points_redeemed: points,
                    points_earned: pointsEarned,
                    delivery_fee: deliveryFee,
                    service_fee: fees.service,
                    discounts: discount
                },
                address,
                times
            })
        } catch (err) {
            console.log('Failed to get the order ready', err)
            showDialog({
                icon: 'alert-circle-outline',
                tone: 'danger',
                title: 'Your order wasn\'t placed',
                text: err instanceof OrderProblem? err.message : 'Please check your connection and try again.'
            })
        } finally {
            setBusy(false)
        }
    }

    // ── Page ──

    const aboutCash = isDelivery? 'Pay the driver' :
                      offer.missing === 0? '10% off when you collect' :
                      type === ''? 'Pay when you get it' :
                      offer.hasSetMeal? 'Set meals aren\'t part of the 10% off' :
                      `Spend ${money(offer.missing)} more for 10% off`

    const notice = ordersPaused? (
        <Notice icon="pause-circle-outline" tone="danger" title="We're not taking orders at the moment">Please try again a little later.</Notice>
    ) : times.closed && (
        <Notice icon="door-closed" title="We're closed right now">
            You can still order, and we'll have it ready after we open at{'\u00a0'}{OPENING_TIME}{times.tomorrow && ' tomorrow'}.
        </Notice>
    )

    const choices = (<>
        {notice}
        <DeliveryChoice type={type}
                        onType={value => dispatch(OrderDetails.setOrderType(value))}
                        addresses={addresses}
                        address={address}
                        onAddress={id => dispatch(OrderDetails.setDeliveryAddress(id))}
                        onAddressAdded={async saved => {
                            await loadAddresses()
                            dispatch(OrderDetails.setDeliveryAddress(saved.id))
                        }}/>
        <TimeChoice times={times} isASAP={isASAP} time={laterTime} onChange={chooseTime}/>
        <Card title="How would you like to pay?">
            <View style={styles.tiles} accessibilityRole="radiogroup">
                <ChoiceTile icon="cash"
                            title="Cash"
                            subtitle={aboutCash}
                            selected={payment === 'CASH'}
                            onPress={() => dispatch(OrderDetails.setPaymentMethod('CASH'))}/>
                <ChoiceTile icon="credit-card-outline"
                            title="Card"
                            subtitle={wallet? `Or pay with ${wallet}` : 'Pay now, securely'}
                            selected={payment === 'CARD'}
                            onPress={() => dispatch(OrderDetails.setPaymentMethod('CARD'))}/>
            </View>
        </Card>
        <Card title="Your details" subtitle="So we can reach you about this order">
            <View style={styles.fields}>
                <Field label="Phone number"
                       icon="phone-outline"
                       placeholder="07700 900123"
                       value={phone}
                       onChangeText={setPhone}
                       error={phone.length > 0 && !phoneValid? 'Enter a UK phone number' : undefined}
                       keyboardType="phone-pad"
                       autoComplete="tel"
                       textContentType="telephoneNumber"
                       maxLength={20}/>
                <Field label="Notes for the kitchen"
                       optional
                       placeholder="Allergies, extra spicy, no onions..."
                       value={orderNotes}
                       onChangeText={text => dispatch(OrderDetails.setOrderNotes(text))}
                       multiline
                       maxLength={250}/>
                {isDelivery && address && (
                    <Field label="Directions for the driver"
                           optional
                           placeholder="The bell is broken, please knock"
                           value={deliveryNotes}
                           onChangeText={text => setDirections(current => ({ ...current, [address.id]: text }))}
                           multiline
                           maxLength={250}/>
                )}
            </View>
        </Card>
    </>)

    const pointsChoice = <PointsChoice balance={balance}
                                       points={points}
                                       most={mostPoints}
                                       earning={pointsEarned}
                                       onPoints={value => dispatch(OrderDetails.setPointsRedeemed(value))}/>

    const placeButton = <Button title={payment === 'CARD'? `Pay ${money(total)}` : 'Place order'}
                                disabled={missing !== null}
                                loading={busy}
                                onPress={placeOrder}/>
    const missingText = missing && <Text variant="small" center>{missing}</Text>

    // The choices stay in the same place whatever the layout. Turning or unfolding the device would
    // otherwise start them again, and lose an address that's being typed in.
    return (
        <View style={[styles.fill, wide && styles.columns]}>
            <View style={styles.fill}>
                <ColumnArea side={wide? 'left' : null}>
                    <PageScroll maxWidth={640}>
                        {choices}
                        {!wide && (
                            <Card title="Your order" padded={false}>
                                <BasketLines/>
                                <View style={styles.cardFooter}>
                                    {pointsChoice}
                                    <Costs costs={costs} total={total}/>
                                </View>
                            </Card>
                        )}
                    </PageScroll>
                </ColumnArea>
            </View>

            {wide? (
                <View style={[styles.summary, {
                    width: SUMMARY_WIDTH + insets.right,
                    paddingRight: insets.right,
                    backgroundColor: colors.card,
                    borderLeftColor: colors.hairline
                }]}>
                    <Text variant="title" accessibilityRole="header" style={styles.summaryTitle}>Your order</Text>
                    <Hairline inset={0}/>
                    <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" style={styles.fill}>
                        <BasketLines/>
                        <View style={styles.summaryPoints}>{pointsChoice}</View>
                    </ScrollView>
                    <Hairline inset={0}/>
                    <View style={[styles.summaryFooter, { paddingBottom: spaceBelow(insets, 16) }]}>
                        <Costs costs={costs} total={total}/>
                        {missingText}
                        {placeButton}
                    </View>
                </View>
            ) : (
                <View style={[styles.bar, {
                    backgroundColor: colors.card,
                    borderTopColor: colors.hairline,
                    paddingLeft: insets.left + gutter,
                    paddingRight: insets.right + gutter,
                    paddingBottom: spaceBelow(insets, 12)
                }]}>
                    <View style={styles.barContent}>
                        {missingText}
                        <View style={styles.barRow}>
                            <View>
                                <Text variant="caption">Total</Text>
                                <Text variant="title" style={styles.amount}>{money(total)}</Text>
                            </View>
                            <View style={styles.fill}>{placeButton}</View>
                        </View>
                    </View>
                </View>
            )}

            {busy && <View style={[StyleSheet.absoluteFill, styles.busy]}/>}
        </View>
    )
}

const styles = StyleSheet.create({
    fill: { flex: 1 },
    tiles: { flexDirection: 'row', gap: 10 },
    fields: { gap: 16 },
    columns: { flexDirection: 'row' },
    summary: { borderLeftWidth: 1 },
    summaryTitle: { padding: 16 },
    summaryPoints: { padding: 16 },
    summaryFooter: { gap: 12, padding: 16 },
    cardFooter: { gap: 16, padding: 16 },
    bar: { borderTopWidth: 1, paddingTop: 10, alignItems: 'center' },
    barContent: { width: '100%', maxWidth: 640, gap: 8 },
    barRow: { flexDirection: 'row', alignItems: 'center', gap: 20 },
    amount: { fontVariant: ['tabular-nums'] },
    busy: { backgroundColor: 'rgba(8, 14, 8, 0.25)' }
})
