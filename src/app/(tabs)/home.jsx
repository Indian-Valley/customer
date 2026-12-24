import ApiManager from '@/src/apiManager/apiManager'
import CustomModal from '@/src/components/common/CustomModal'
import HeroTabItem from '@/src/components/home/HeroTabItem'
import Indicator from '@/src/components/home/Indicator'
import LiveOrderAccordion from '@/src/components/home/LiveOrderAccordion'
import OrderAccordion from '@/src/components/home/OrderAccordion'
import ShadowText from '@/src/components/home/ShadowText'
import LoadingScreen from '@/src/components/screen/LoadingScreen'
import { NotificationList } from '@/src/components/ui/Header/NotificationList'
import { info } from '@/src/constants'
import { useAuth } from '@/src/contexts/AuthContexts'
import { useTheme } from '@/src/contexts/ThemeContext'

import { Icon, TabView } from '@rneui/themed'
import { LinearGradient } from 'expo-linear-gradient'
import { Link, useLocalSearchParams, useRouter } from 'expo-router'
import React, { useEffect, useState } from 'react'

import { Alert, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Header from '../../components/ui/Header/Header'


export default function HomeScreen() {

    const navigation = useRouter()
    const insets = useSafeAreaInsets()

    const {
        colors,
        textStyle,
        backgroundStyle,
        boxShadowLargeStyle,
        insetShadowStyle,
        shadowStyle,
        boxShadowSmallStyle
    } = useTheme()
    const { user, userDataLoading } = useAuth()

    const [index, setIndex] = useState(0)
    const [currentOrders, setCurrentOrders] = useState(null)
    const [prevOrders, setPrevOrders] = useState(null)
    const [addresses, setAddresses] = useState(null)

    const [showNotifications, setShowNotifications] = useState(false)
    const [notifs, setNotifs] = useState(null)

    useEffect(() => {
        const intervalId = setInterval(() => {
            setIndex((index + 1) % 4)
        }, 5000)
        return () => clearInterval(intervalId)

    }, [index])

    const loadAddresses = async () => {
        const res = await ApiManager.getCustomerAddress(user.customer_id)
        if (res.success) {
            setAddresses(res.data)
        } else {
            console.log('error: ', res)
            Alert.alert('Failed to load user addresses', res.error)
        }
    }

    const fetchCurrentOrders = async () => {
        const res = await ApiManager.getCurrentOrders(user.customer_id)

        if (res.success) {
            setCurrentOrders(res.data)
        } else {
            console.log('error: ', res)
            Alert.alert('Failed to load user orders', res.error)
        }
    }

    const getPreviousOrders = async () => {
        const res = await ApiManager.getPreviousOrders(user.customer_id)
        if (res.success) {

            setPrevOrders(res.data.filter(order => order.status !== 'PENDING'))
        } else {
            console.log('error: ', res)
            Alert.alert('Error', 'Failed to load previous orders')
        }
    }

    const fetchNotifs = async () => {
        const res = await ApiManager.getNotifications(user.customer_id)

        console.log(res)
        if (res.success) {
            setNotifs(res.data)
        } else {
            console.log(res.error)
            Alert.alert('Error!', res.error)
        }
    }

    const showNotifModal = () => {
        fetchNotifs()
        setShowNotifications(true)
    }

    // Set when the app was opened by tapping a pushed post.
    const { inbox } = useLocalSearchParams()
    useEffect(() => {
        if (inbox && user?.customer_id) showNotifModal()
    }, [inbox, user?.customer_id])

    const isGuest = !userDataLoading && !user?.customer_id

    useEffect(() => {
        if (userDataLoading) return

        if (!user?.customer_id) {
            // Guest: nothing account-specific to load.
            setAddresses([])
            setCurrentOrders([])
            setPrevOrders([])
            setNotifs([])
            return
        }

        loadAddresses()
        fetchCurrentOrders()
        getPreviousOrders()
        fetchNotifs()
    }, [userDataLoading, user?.customer_id])

    if (userDataLoading) {
        return <LoadingScreen loadingText="Loading user details..."/>
    } else if (prevOrders === null || currentOrders === null) {
        return <LoadingScreen loadingText="Loading user orders..."/>
    } else if (addresses === null) {
        return <LoadingScreen loadingText="Loading user addresses..."/>
    }

    return (<>

        <CustomModal title="Notifications" showModal={showNotifications} setShowModal={setShowNotifications}>
            <NotificationList notifs={notifs}/>
        </CustomModal>

        <View style={backgroundStyle} className="flex-1 w-full">
            <Header title="Home"
                    rightBtn={isGuest? undefined : () =>
                        <TouchableOpacity onPress={showNotifModal}
                                          style={[
                                              { backgroundColor: colors.link },
                                              shadowStyle
                                          ]}
                                          className="z-10 m-2 w-10 h-10 rounded-full items-center justify-center">
                            <Icon name="bell" type="feather" size={20} color={colors.linkText}/>
                        </TouchableOpacity>}
            />


            <ScrollView showsVerticalScrollIndicator={false}>

                {/* ── Hero Banner Carousel ── */}
                <View className="relative w-full aspect-square z-10 overflow-hidden">
                    <TabView value={index}
                             onChange={setIndex}
                             animationType="spring"
                             containerStyle={{ width: '100%', height: '100%' }}>

                        <HeroTabItem image={require('@/assets/images/banners/samosa_banner.jpg')}>
                            <Text style={styles.tabText}
                                  numberOfLines={1}
                                  adjustsFontSizeToFit={true}>
                                Hey {user?.first_names? user.first_names.toUpperCase() : 'THERE'}!
                            </Text>
                            <ShadowText text="HUNGRY?"/>
                        </HeroTabItem>

                        <HeroTabItem image={require('@/assets/images/banners/curry_banner.png')}>
                            <Text style={styles.tabText}
                                  numberOfLines={1}
                                  adjustsFontSizeToFit={true}>
                                KEEP CALM
                            </Text>
                            <Text className="text-white text-center items-center font-bold text-3xl w-3/5 h-1/8 -mt-2">
                                AND
                            </Text>
                            <ShadowText text="CURRY ON!"/>
                        </HeroTabItem>

                        <HeroTabItem image={require('@/assets/images/banners/naan_banner.jpg')}>
                            <Text style={styles.tabText}
                                  numberOfLines={1}
                                  adjustsFontSizeToFit={true}>
                                Naan-stop
                            </Text>
                            <ShadowText text="FLAVOUR!"/>
                        </HeroTabItem>

                        <HeroTabItem image={require('@/assets/images/banners/traditional_food_banner.jpg')}>
                            <Text style={styles.tabText}
                                  numberOfLines={1}
                                  adjustsFontSizeToFit={true}>
                                Hey now, don't
                            </Text>
                            <ShadowText text="DAAL-AY!"/>
                        </HeroTabItem>

                    </TabView>

                    {/* Order Now CTA */}
                    <View className="absolute bottom-0 left-0 right-0 w-full h-1/4 flex-col justify-start items-center">

                        <TouchableOpacity onPress={() => { navigation.navigate('/order') }}
                                          className="mx-4 w-4/5"
                                          activeOpacity={0.85}>
                            <LinearGradient colors={['#2B4D17', '#26A96C', '#177E89']}
                                            start={{ x: 0, y: 0 }}
                                            end={{ x: 1, y: 1 }}
                                            style={[styles.orderNowBtn, { width: '100%' }]}>
                                <Icon name="restaurant-menu" type="material" size={22} color="#fff"/>
                                <Text style={styles.orderNowText}>
                                    Order Now
                                </Text>
                            </LinearGradient>
                        </TouchableOpacity>

                        <View className="my-auto w-full flex-row justify-center items-center">
                            <Indicator isFocused={index === 0} onPress={() => setIndex(0)}/>
                            <Indicator isFocused={index === 1} onPress={() => setIndex(1)}/>
                            <Indicator isFocused={index === 2} onPress={() => setIndex(2)}/>
                            <Indicator isFocused={index === 3} onPress={() => setIndex(3)}/>
                        </View>
                    </View>

                </View>

                {/* ── Live Orders Card ── */}
                {currentOrders.length > 0 && (
                    <View style={[{ backgroundColor: colors.card }, boxShadowLargeStyle, styles.card]}>
                        <View style={styles.cardHeader}>
                            <View style={[styles.cardIconWrap, { backgroundColor: '#e5a93b22' }]}>
                                <Icon name="local-fire-department" type="material" size={20} color="#e5a93b"/>
                            </View>
                            <View style={{ flex: 1 }}>
                                <Text style={[textStyle, styles.cardTitle]}>Live Orders</Text>
                                <Text style={[textStyle, styles.cardSubtitle]}>Track your current orders</Text>
                            </View>
                            <View style={[styles.statusBadge, { backgroundColor: '#26A96C22' }]}>
                                <View style={styles.statusDot}/>
                                <Text style={styles.statusText}>Active</Text>
                            </View>
                        </View>
                        {currentOrders.map((order) => (
                            <LiveOrderAccordion key={order.id}
                                                order={order}
                                                address={addresses.filter(address => address.id === order.delivery_address)[0]}/>
                        ))}
                    </View>
                )}

                {/* ── Guest sign-in prompt ── */}
                {isGuest && (
                    <View style={[{ backgroundColor: colors.card }, boxShadowLargeStyle, styles.card]}>
                        <View style={styles.cardHeader}>
                            <View style={[styles.cardIconWrap, { backgroundColor: colors.link + '22' }]}>
                                <Icon name="person-outline" type="material" size={20} color={colors.link}/>
                            </View>
                            <View style={{ flex: 1 }}>
                                <Text style={[textStyle, styles.cardTitle]}>Sign in to order</Text>
                                <Text style={[textStyle, styles.cardSubtitle]}>Track orders, save addresses and earn rewards</Text>
                            </View>
                        </View>
                        <View className="flex-row gap-3 px-4 pt-3 pb-4">
                            <TouchableOpacity onPress={() => navigation.push('/login')}
                                              className="flex-1 items-center rounded-full py-3"
                                              style={{ backgroundColor: colors.link }}>
                                <Text style={{ color: colors.linkText }} className="font-bold">Log In</Text>
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => navigation.push('/signup')}
                                              className="flex-1 items-center rounded-full py-3"
                                              style={{ backgroundColor: colors.link + '22' }}>
                                <Text style={textStyle} className="font-bold">Create Account</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                )}

                {/* ── Previous Orders Card ── */}
                {!isGuest && <View style={[{ backgroundColor: colors.card }, boxShadowLargeStyle, styles.card]}>
                    <View style={styles.cardHeader}>
                        <View style={[styles.cardIconWrap, { backgroundColor: colors.link + '22' }]}>
                            <Icon name="history" type="material" size={20} color={colors.link}/>
                        </View>
                        <View style={{ flex: 1 }}>
                            <Text style={[textStyle, styles.cardTitle]}>Previous Orders</Text>
                            <Text style={[textStyle, styles.cardSubtitle]}>Reorder your favourites</Text>
                        </View>
                    </View>
                    {prevOrders.length === 0? (
                        <View style={styles.emptyState}>
                            <View style={[styles.emptyIconWrap, { backgroundColor: colors.text + '22' }]}>
                                <Icon name="receipt-long" type="material" color={colors.text} size={28}/>
                            </View>
                            <Text style={[textStyle, styles.emptyText]}>No Previous Orders Found</Text>
                            <Text style={[textStyle, styles.emptySubtext]}>Your order history will appear
                                here</Text>
                        </View>
                    ) : prevOrders.length <= 3? (
                        prevOrders.map((order) => (
                            <OrderAccordion key={order.id} order={order}
                                            address={addresses.filter(address => address.id === order.delivery_address)[0]}/>
                        ))
                    ) : (<>
                        <OrderAccordion key={prevOrders[0].id} order={prevOrders[0]}
                                        address={addresses.filter(address => address.id === prevOrders[0].delivery_address)[0]}/>
                        <OrderAccordion key={prevOrders[1].id} order={prevOrders[1]}
                                        address={addresses.filter(address => address.id === prevOrders[1].delivery_address)[0]}/>
                        <Link href="/more/order-history" withAnchor asChild>
                            <TouchableOpacity className="flex-row items-center justify-center"
                                              style={{ backgroundColor: colors.link + '11' }}>

                                <Text style={textStyle} className="font-bold text-sm m-2">View All</Text>
                                <Icon type="material" name="keyboard-double-arrow-right" color={colors.link}/>
                            </TouchableOpacity>
                        </Link>

                    </>)}
                </View>}

                <View className="m-4 rounded-2xl overflow-hidden"
                      style={[{ backgroundColor: colors.card }, boxShadowLargeStyle]}>
                    <View className="w-full aspect-square ">
                        <Image style={{ flex: 1, height: undefined, width: undefined, top: 0, left: 0 }}
                               source={require('@/assets/images/indian-valley-restaurant.jpg')}/>
                    </View>
                    <View className="p-3">
                        <Text style={textStyle} className="font-bold pt-2 text-center text-2xl">{info.title}</Text>
                        <Text style={textStyle} className="text-sm p-4 text-center">{info.description}</Text>

                        <View className="flex-row mt-2 items-start p-4 rounded-xl"
                              style={[{ backgroundColor: colors.background + '33' }, boxShadowSmallStyle]}>

                            <View className="rounded-md p-2 opacity-80" style={{ backgroundColor: colors.background }}>
                                <Icon type="material" name="watch-later" size={26} color={colors.primary}/>
                            </View>
                            <View className="ml-4">
                                <Text style={textStyle} className="text-lg">Opening Hours</Text>
                                <Text style={textStyle} className="text-sm">{info.openingHoursDescription}</Text>
                            </View>
                        </View>
                        <Link href={info.mapsLink} asChild>
                            <TouchableOpacity>
                                <View className="flex-row mt-2 items-start p-4 rounded-xl"
                                      style={[{ backgroundColor: colors.link + '19', border: 0 }, boxShadowSmallStyle]}>
                                    <View className="rounded-md p-2 opacity-80"
                                          style={{ backgroundColor: colors.link }}>
                                        <Icon type="material" name="pin-drop" size={26} color={colors.linkText}/>
                                    </View>
                                    <View className="ml-4">
                                        <Text style={textStyle} className="text-lg">{info.location.address.line1}</Text>
                                        <Text style={textStyle} className="text-sm">{info.location.address.line2}</Text>
                                        <Text style={textStyle} className="text-sm">{info.location.address.town}</Text>
                                        <Text style={textStyle}
                                              className="text-sm">{info.location.address.postcode}</Text>

                                    </View>
                                </View>

                            </TouchableOpacity>
                        </Link>
                        <Link href={`tel:${info.phone}`} asChild>
                            <TouchableOpacity>
                                <View className="flex-row mt-2 items-start p-4 rounded-xl"
                                      style={[{ backgroundColor: colors.link + '19', border: 0 }, boxShadowSmallStyle]}>
                                    <View className="rounded-md p-2 opacity-80"
                                          style={{ backgroundColor: colors.link }}>
                                        <Icon type="material" name="phone" size={26} color={colors.linkText}/>
                                    </View>
                                    <View className="ml-4">
                                        <Text style={textStyle} className="text-lg">Contact</Text>
                                        <Text style={textStyle} className="text-sm">{info.phone}</Text>

                                    </View>
                                </View>
                            </TouchableOpacity>
                        </Link>
                    </View>
                </View>
                <View className="w-full h-12"/>

            </ScrollView>
        </View>
    </>)
}

const styles = StyleSheet.create({
    // Order Now CTA
    orderNowBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 999,
        paddingVertical: 16,
        paddingHorizontal: 32,
        borderWidth: 3,
        borderColor: 'rgba(255,255,255,0.5)',
        width: '100%',
        overflow: 'hidden'
    },
    orderNowText: {
        color: '#fff',
        fontSize: 20,
        fontWeight: '800',
        letterSpacing: 0.5
    },

    // Cards
    card: {
        marginHorizontal: 16,
        marginTop: 16,
        borderRadius: 20,
        overflow: 'hidden'
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingHorizontal: 16,
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(150,150,150,0.15)'
    },
    cardIconWrap: {
        width: 40,
        height: 40,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center'
    },
    cardTitle: {
        fontSize: 17,
        fontWeight: '700'
    },
    cardSubtitle: {
        fontSize: 12,
        opacity: 0.5,
        marginTop: 1
    },

    // Status badge
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 999
    },
    statusDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#26A96C'
    },
    statusText: {
        color: '#26A96C',
        fontSize: 12,
        fontWeight: '700'
    },

    // Empty state
    emptyState: {
        alignItems: 'center',
        paddingVertical: 32,
        paddingHorizontal: 24
    },
    emptyIconWrap: {
        width: 56,
        height: 56,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 12
    },
    emptyText: {
        fontSize: 15,
        fontWeight: '700',
        marginBottom: 4
    },
    emptySubtext: {
        fontSize: 13,
        opacity: 0.5
    },

    tabText: {
        fontSize: 50,
        fontFamily: 'BebasNeue Arial',
        color: 'white',
        fontWeight: 'bold',
        width: '80%',
        height: '30%',
        textAlign: 'center',
        justifyContent: 'center',
        alignItems: 'center',
    }
})