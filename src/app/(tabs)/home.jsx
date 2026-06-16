import ApiManager from '@/src/apiManager/apiManager'
import Header from '@/src/components/Header'
import HeroTabItem from '@/src/components/home/HeroTabItem'
import Indicator from '@/src/components/Indicator'
import LiveOrderAccordion from '@/src/components/order/LiveOrderAccordion'
import OrderAccordion from '@/src/components/order/OrderAccordion'
import LoadingScreen from '@/src/components/screen/LoadingScreen'
import ShadowText from '@/src/components/ShadowText'
import { info } from '@/src/constants'
import { useAuth } from '@/src/contexts/AuthContexts'
import { useTheme } from '@/src/contexts/ThemeContext'

import { Icon, TabView } from '@rneui/themed'
import { LinearGradient } from 'expo-linear-gradient'
import { Link, useRouter } from 'expo-router'
import { useEffect, useState } from 'react'

import { Alert, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'

export default function HomeScreen() {

    const navigation = useRouter()

    const { colors, textStyle, backgroundStyle, shadowStyle } = useTheme()

    const { user, userDataLoading } = useAuth()

    const [index, setIndex] = useState(0)
    const [currentOrders, setCurrentOrders] = useState(null)
    const [prevOrders, setPrevOrders] = useState(null)
    const [addresses, setAddresses] = useState(null)

    useEffect(() => {
        const intervalId = setInterval(() => {
            setIndex((index + 1) % 4)
        }, 3000)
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

    useEffect(() => {
        if (!userDataLoading) {
            loadAddresses()
            fetchCurrentOrders()
            getPreviousOrders()
        }
    }, [userDataLoading])

    if (userDataLoading) {
        return <LoadingScreen loadingText="Loading user details..."/>
    } else if (prevOrders === null || currentOrders === null) {
        return <LoadingScreen loadingText="Loading user orders..."/>
    } else if (addresses === null) {
        return <LoadingScreen loadingText="Loading user addresses..."/>
    }

    return (

        <View style={backgroundStyle} className="flex-1">
            <Header title="Home" showNotifBtn={true}/>
            <ScrollView showsVerticalScrollIndicator={false}>

                {/* ── Hero Banner Carousel ── */}
                <View className="w-full aspect-square">
                    <TabView value={index}
                             onChange={setIndex}
                             animationType="spring"
                             containerStyle={{ width: '100%', height: '100%' }}>

                        <HeroTabItem image={require('@/assets/images/banners/samosa_banner.jpg')}>
                            <Text style={{ fontSize: 200, fontFamily: 'bebas' }}
                                  className="text-white text-center font-bold mx-8 mt-4"
                                  numberOfLines={1}
                                  adjustsFontSizeToFit={true}>
                                Hey {user?.first_names?.toUpperCase()}!
                            </Text>
                            <ShadowText text="HUNGRY?"/>
                        </HeroTabItem>

                        <HeroTabItem image={require('@/assets/images/banners/curry_banner.png')}>
                            <Text style={{ fontSize: 200, fontFamily: 'bebas' }}
                                  className="text-white text-center font-bold px-6 mt-4"
                                  numberOfLines={1}
                                  adjustsFontSizeToFit={true}>
                                KEEP CALM
                            </Text>
                            <Text style={{ fontFamily: 'bebas' }}
                                  className="text-white text-center font-bold text-3xl w-4/5 mt-2">
                                AND
                            </Text>
                            <ShadowText text="CURRY ON!"/>
                        </HeroTabItem>

                        <HeroTabItem image={require('@/assets/images/banners/naan_banner.jpg')}>
                            <Text style={{ fontSize: 200, fontFamily: 'bebas' }}
                                  className="text-white text-center font-bold w-4/5 mt-4"
                                  numberOfLines={1}
                                  adjustsFontSizeToFit={true}>
                                Naan-stop
                            </Text>
                            <ShadowText text="FLAVOUR!"/>
                        </HeroTabItem>

                        <HeroTabItem image={require('@/assets/images/banners/traditional_food_banner.jpg')}>
                            <Text style={{ fontSize: 200, fontFamily: 'bebas' }}
                                  className="text-white text-center font-bold w-4/5 mt-4"
                                  numberOfLines={1}
                                  adjustsFontSizeToFit={true}>
                                Hey now, don't
                            </Text>
                            <ShadowText text="DAAL-AY!"/>
                        </HeroTabItem>

                    </TabView>

                    {/* Carousel indicators */}
                    <View className="absolute bottom-4 w-full flex-row justify-center items-center">
                        <Indicator isFocused={index === 0} onPress={() => setIndex(0)}/>
                        <Indicator isFocused={index === 1} onPress={() => setIndex(1)}/>
                        <Indicator isFocused={index === 2} onPress={() => setIndex(2)}/>
                        <Indicator isFocused={index === 3} onPress={() => setIndex(3)}/>
                    </View>

                    {/* Order Now CTA */}
                    <View className="absolute bottom-0 left-0 w-full h-1/3 flex-col justify-start items-center">

                        <TouchableOpacity onPress={() => { navigation.navigate('/order') }}
                                          className="m-4 w-4/5"
                                          activeOpacity={0.85}>
                            <LinearGradient colors={['#2B4D17', '#26A96C', '#177E89']} start={{ x: 0, y: 0 }}
                                            end={{ x: 1, y: 1 }}
                                            style={styles.orderNowBtn}>
                                <Icon name="restaurant-menu" type="material" size={22} color="#fff"/>
                                <Text style={styles.orderNowText}>
                                    Order Now
                                </Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* ── Live Orders Card ── */}
                {currentOrders.length > 0 && (
                    <View>
                        <View style={[{ backgroundColor: colors.card }, shadowStyle, styles.card]}>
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
                    </View>
                )}

                {/* ── Previous Orders Card ── */}
                <View>
                    <View style={[{ backgroundColor: colors.card }, shadowStyle, styles.card]}>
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
                                <OrderAccordion key={order.id} order={order} address={addresses.filter(address => address.id === order.delivery_address)[0]}/>
                            ))
                        ) : (<>
                            <OrderAccordion key={prevOrders[0].id} order={prevOrders[0]} address={addresses.filter(address => address.id === prevOrders[0].delivery_address)[0]}/>
                            <OrderAccordion key={prevOrders[1].id} order={prevOrders[1]} address={addresses.filter(address => address.id === prevOrders[1].delivery_address)[0]}/>
                            <Link href="/more/order-history" withAnchor asChild>
                                <TouchableOpacity className="flex-row items-center justify-center"
                                                  style={{ backgroundColor: colors.link + '11' }}>

                                    <Text style={textStyle} className="font-bold text-sm m-2">View All</Text>
                                    <Icon type="material" name="keyboard-double-arrow-right" color={colors.link}/>
                                </TouchableOpacity>
                            </Link>

                        </>)}
                    </View>
                </View>

                <View className="m-4 rounded-2xl overflow-hidden" style={{ backgroundColor: colors.card }}>
                    <View className="w-full aspect-square ">
                        <Image style={{ flex: 1, height: undefined, width: undefined, top: 0, left: 0 }}
                               source={require('@/assets/images/indian-valley-restaurant.jpg')}/>
                    </View>
                    <View className="py-4">
                        <Text style={textStyle} className="font-bold text-center text-lg">{info.title}</Text>
                        <Text style={textStyle} className="text-sm p-4 text-center">{info.description}</Text>

                        <View className="flex-row mt-2 items-start px-2 mx-2 rounded-xl py-2"
                              style={{ backgroundColor: colors.background + '33' }}>

                            <View className="rounded-md p-2 opacity-80" style={{ backgroundColor: colors.background }}>
                                <Icon type="material" name="watch-later" size={26} color={colors.primary}/>
                            </View>
                            <View className="ml-4">
                                <Text style={textStyle} className="text-lg">Opening Hours</Text>
                                <Text style={textStyle} className="text-sm">{info.openingHoursDescription}</Text>
                            </View>
                        </View>
                        <Link href={info.mapsLink} asChild>
                            <TouchableOpacity className="flex-row mt-2 items-start px-2 mx-2 rounded-xl py-2"
                                              style={{ backgroundColor: colors.link + '19' }}>

                                <View className="rounded-md p-2 opacity-80" style={{ backgroundColor: colors.link }}>
                                    <Icon type="material" name="pin-drop" size={26} color={colors.linkText}/>
                                </View>
                                <View className="ml-4">
                                    <Text style={textStyle} className="text-lg">{info.location.address.line1}</Text>
                                    <Text style={textStyle} className="text-sm">{info.location.address.line2}</Text>
                                    <Text style={textStyle} className="text-sm">{info.location.address.town}</Text>
                                    <Text style={textStyle} className="text-sm">{info.location.address.postcode}</Text>

                                </View>
                            </TouchableOpacity>
                        </Link>
                        <Link href={`tel:${info.phone}`} asChild>
                            <TouchableOpacity className="flex-row mt-2 items-start px-2 mx-2 rounded-xl py-2"
                                              style={{ backgroundColor: colors.link + '19' }}>

                                <View className="rounded-md p-2 opacity-80" style={{ backgroundColor: colors.link }}>
                                    <Icon type="material" name="phone" size={26} color={colors.linkText}/>
                                </View>
                                <View className="ml-4">
                                    <Text style={textStyle} className="text-lg">Contact</Text>
                                    <Text style={textStyle} className="text-sm">{info.phone}</Text>

                                </View>
                            </TouchableOpacity>
                        </Link>
                    </View>
                </View>
                <View className="w-full h-12"/>

            </ScrollView>
        </View>
    )
}

const styles = StyleSheet.create({
    // Order Now CTA
    orderNowBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        borderRadius: 999,
        paddingVertical: 16,
        paddingHorizontal: 32,
        borderWidth: 3,
        borderColor: 'rgba(255,255,255,0.5)'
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
    }
})