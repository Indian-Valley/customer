import ApiManager from '@/src/apiManager/apiManager'
import Header from '../../../components/ui/Header/Header'
import MenuDivider from '../../../components/order/MenuDivider'
import { info } from '@/src/constants'
import { useAuth } from '@/src/contexts/AuthContexts'
import { useTheme } from '@/src/contexts/ThemeContext'
import { emptyCart } from '@/src/slices/cartSlice'
import {
    resetOrderDetails,
    selectDeliveryAddressFull,
    selectIsASAP,
    selectOrderTime,
    selectOrderType,
    selectPaymentMethod
} from '@/src/slices/orderDetailsSlice'

import { Icon } from '@rneui/themed'
import { LinearGradient } from 'expo-linear-gradient'
import { useRouter } from 'expo-router'
import { useEffect, useState } from 'react'
import { Image, Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useDispatch, useSelector } from 'react-redux'


export default function OrderConfirmationScreen() {
    const router = useRouter()
    const dispatch = useDispatch()
    const { colors, textStyle, shadowStyle, backgroundStyle } = useTheme()
    const insets = useSafeAreaInsets()

    const { user, setUserDataLoading, updateUserData } = useAuth()

    const [orderTime, setOrderTime] = useState(useSelector(selectOrderTime))
    const [isASAP, setIsASAP] = useState(useSelector(selectIsASAP))
    const [orderType, setOrderType] = useState(useSelector(selectOrderType))
    const [paymentMethod, setPaymentMethod] = useState(useSelector(selectPaymentMethod))
    const [address, setAddress] = useState(useSelector(selectDeliveryAddressFull))

    // only empty the cart once on mount
    useEffect(() => {
        dispatch(emptyCart())
        dispatch(resetOrderDetails())

        const refreshCustomer = async () => {

            setUserDataLoading(true)
            const res = await ApiManager.getCustomerDetails(user.id)
            if (res.success) {
                updateUserData({ points_balance: res.data.points_balance })
            } else {
                console.log('error getting user details', res)
            }

            setUserDataLoading(false)
        }

        refreshCustomer()
    }, [])

    function backToMenu() {
        // This screen is a modal in the Order tab's stack: close it before switching tab,
        // otherwise it stays on top. This also leaves the Order tab back at the menu.
        if (router.canDismiss()) router.dismissAll()
        router.navigate('/home')
    }

    const displayTime = isASAP? `ASAP (~${orderTime})` : orderTime

    return (
        <View style={backgroundStyle} className="flex-1">
            <Header title="Order Confirmed" hasBack={false} showAccount={false}/>


            <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
                        showsVerticalScrollIndicator={false}>

                {/* ── Hero celebration card ── */}
                <LinearGradient colors={['#2B4D17', '#26A96C', '#177E89']}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                                style={styles.heroGradient}>

                    <Image source={require('@/assets/images/cooking.gif')}
                           style={styles.heroGif}
                           resizeMode="contain"/>

                    <Text style={styles.heroTitle}>Thank You!</Text>

                    <MenuDivider fill={colors.linkText}/>

                    <Text style={[
                        styles.heroSubtitle, {
                            backgroundColor: colors.card + '22',
                            padding: 12,
                            borderRadius: 8
                        }
                    ]}>
                        Your order has been placed and{'\n'}our chefs are getting started!
                    </Text>

                    {/* Estimated time pill */}
                    <View style={styles.timePill}>
                        <Icon name="schedule" type="material" size={16} color="#2B4D17"/>
                        <Text style={styles.timePillText}>{displayTime}</Text>
                    </View>
                </LinearGradient>

                {/* ── Back to menu button ── */}
                <TouchableOpacity style={[styles.menuBtn, { backgroundColor: colors.link }]}
                                  onPress={backToMenu}
                                  activeOpacity={0.85}>
                    <Icon name="restaurant-menu" type="material" size={20} color="#fff"/>
                    <Text style={styles.menuBtnText}>Back</Text>
                </TouchableOpacity>

                {/* ── Order summary card ── */}
                <View style={[
                    { backgroundColor: colors.card },
                    shadowStyle,
                    styles.card
                ]}>
                    <View style={styles.cardHeader}>
                        <Icon name="receipt-long" type="material" size={20} color={colors.link}/>
                        <Text style={[textStyle, styles.cardTitle]}>Order Summary</Text>
                    </View>

                    <View style={[styles.infoRow]}>
                        <View style={[styles.infoIconWrap, { backgroundColor: colors.link + '22' }]}>
                            <Icon name={orderType === 'Delivery'? 'moped' : 'food-takeout-box'}
                                  type="material-community" size={18} color={colors.link}/>
                        </View>
                        <View style={styles.infoText}>
                            <Text style={[textStyle, styles.infoLabel]}>Order type</Text>
                            <Text style={[textStyle, styles.infoValue]}>{orderType}</Text>
                            {orderType === 'Delivery' && (<>
                                <Text style={textStyle} className="text-sm">{address.line1}</Text>
                                {address.line2 && <Text style={textStyle} className="text-sm">{address.line2}</Text>}
                                <Text style={textStyle} className="text-sm">{address.town}</Text>
                                <Text style={textStyle} className="text-sm">{address.postcode}</Text>
                            </>)}
                        </View>
                    </View>
                    <View style={[styles.infoRow]}>
                        <View style={[styles.infoIconWrap, { backgroundColor: colors.link + '22' }]}>
                            <Icon name="payments"
                                  type="material" size={18} color={colors.link}/>
                        </View>
                        <View style={styles.infoText}>
                            <Text style={[textStyle, styles.infoLabel]}>Payment method</Text>
                            <Text style={[textStyle, styles.infoValue]}>{paymentMethod || '—'}</Text>
                        </View>
                    </View>
                    <View style={[styles.infoRow]}>
                        <View style={[styles.infoIconWrap, { backgroundColor: colors.link + '22' }]}>
                            <Icon name="schedule"
                                  type="material" size={18} color={colors.link}/>
                        </View>
                        <View style={styles.infoText}>
                            <Text style={[textStyle, styles.infoLabel]}>Estimated arrival</Text>
                            <Text style={[textStyle, styles.infoValue]}>{displayTime || '—'}</Text>
                        </View>
                    </View>
                </View>

                {/* ── Contact card ── */}
                <View
                    style={[
                        { backgroundColor: colors.card },
                        shadowStyle,
                        styles.card
                    ]}
                >
                    <View style={styles.cardHeader}>
                        <Icon name="support-agent" type="material" size={20} color={colors.link}/>
                        <Text style={[textStyle, styles.cardTitle]}>Need Help?</Text>
                    </View>

                    <Text style={[textStyle, styles.helpBody]}>
                        If you have any issues with your order, don't hesitate to call us.
                    </Text>

                    <TouchableOpacity style={[styles.callBtn, { backgroundColor: colors.help }]}
                                      onPress={() => Linking.openURL(`tel:${info.phone}`)}
                                      activeOpacity={0.8}>
                        <View style={[styles.callIconWrap, { backgroundColor: 'rgba(0,0,0,0.15)' }]}>
                            <Icon name="phone" type="material" size={20} color="#fff"/>
                        </View>
                        <View style={styles.callTextWrap}>
                            <Text style={styles.callLabel}>Call us on</Text>
                            <Text style={styles.callNumber}>{info.phone}</Text>
                        </View>
                        <Icon name="chevron-right" type="material" size={24} color="rgba(255,255,255,0.8)"/>
                    </TouchableOpacity>
                </View>

            </ScrollView>
        </View>
    )
}

const styles = StyleSheet.create({
    // hero
    heroGradient: {
        margin: 16,
        borderRadius: 24,
        alignItems: 'center',
        paddingTop: 32,
        paddingBottom: 28,
        paddingHorizontal: 24
    },
    heroGif: {
        width: 120,
        height: 120,
        marginBottom: 12
    },
    heroTitle: {
        color: '#fff',
        fontSize: 30,
        fontWeight: '800',
        marginBottom: 8,
        textAlign: 'center',
        letterSpacing: 0.3
    },
    heroSubtitle: {
        color: 'rgba(255,255,255,0.88)',
        fontSize: 15,
        textAlign: 'center',
        lineHeight: 22,
        marginBottom: 20
    },
    timePill: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderRadius: 999,
        paddingVertical: 8,
        paddingHorizontal: 18,
        gap: 6
    },
    timePillText: {
        color: '#2B4D17',
        fontWeight: '700',
        fontSize: 15
    },

    // card shared
    card: {
        marginHorizontal: 16,
        marginBottom: 16,
        borderRadius: 20,
        paddingVertical: 8,
        overflow: 'hidden'
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingHorizontal: 16,
        paddingVertical: 14
    },
    cardTitle: {
        fontSize: 17,
        fontWeight: '700'
    },

    // info rows
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
        gap: 12
    },
    infoIconWrap: {
        width: 36,
        height: 36,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center'
    },
    infoText: {
        flex: 1
    },
    infoLabel: {
        fontSize: 12,
        opacity: 0.55,
        marginBottom: 1
    },
    infoValue: {
        fontSize: 15,
        fontWeight: '600'
    },

    // contact
    helpBody: {
        fontSize: 14,
        opacity: 0.7,
        paddingHorizontal: 16,
        marginBottom: 12,
        lineHeight: 20
    },
    callBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        marginHorizontal: 16,
        marginBottom: 16,
        borderRadius: 14,
        paddingVertical: 14,
        paddingHorizontal: 16,
        gap: 12
    },
    callIconWrap: {
        width: 40,
        height: 40,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center'
    },
    callTextWrap: {
        flex: 1
    },
    callLabel: {
        color: 'rgba(255,255,255,0.75)',
        fontSize: 11
    },
    callNumber: {
        color: '#fff',
        fontWeight: '700',
        fontSize: 16
    },

    // back to menu
    menuBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        marginHorizontal: 16,
        marginTop: 4,
        marginBottom: 16,
        borderRadius: 16,
        paddingVertical: 16
    },
    menuBtnText: {
        color: '#fff',
        fontWeight: '700',
        fontSize: 16
    }
})