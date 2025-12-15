import ApiManager from '@/src/apiManager/apiManager'
import Indicator from '@/src/components/Indicator'
import ShadowText from '@/src/components/ShadowText'
import { featured } from '@/src/constants'
import { useTheme } from '@/src/contexts/ThemeContext'
import { TabView } from '@rneui/themed'
import { LinearGradient } from 'expo-linear-gradient'
import { useRouter } from 'expo-router'
import { useEffect, useState } from 'react'

import { Image, ScrollView, Text, TouchableOpacity, View } from 'react-native'
import LiveOrderAccordion from '@/src/components/order/LiveOrderAccordion'

import FeaturedRow from '../../components/FeaturedRow'
import Header from '../../components/Header'
import { useAuth } from '../../contexts/AuthContexts'

export default function HomeScreen() {

    const navigation = useRouter()

    const { colors, textStyle, backgroundStyle, shadowStyle } = useTheme()

    const { user } = useAuth()

    const [index, setIndex] = useState(0)
    const [currentOrders, setCurrentOrders] = useState(null)

    useEffect(() => {
        const intervalId = setInterval(() => {

            setIndex((index + 1) % 4)
        }, 3000)
        return () => clearInterval(intervalId)

    }, [index])


    useEffect(() => {
        const fetchCurrentOrders = async () => {
            const res = await ApiManager.getCurrentOrders(user.customer_id)

            if (!res.success) {
                console.log('error: ', res)
            } else {
                setCurrentOrders(res.data)
            }
        }

        fetchCurrentOrders()
    }, [])

    return (

        <View style={backgroundStyle} className="flex-1">
            <Header title="Home" showAccount={true}/>
            <ScrollView showsVerticalScrollIndicator={false}>
                <View className="w-full aspect-square">
                    <TabView value={index}
                             onChange={setIndex}
                             animationType="spring"
                             containerStyle={{ width: '100%', height: '100%' }}>
                        <TabView.Item style={{ width: '100%', height: '100%' }}>
                            <View className="w-full h-full ">
                                <Image style={{ flex: 1, height: undefined, width: undefined, top: 0, left: 0 }}
                                       source={require('@/assets/images/banners/samosa_banner.jpg')}/>
                                <View style={{ backgroundColor: 'rgba(0, 0, 0, 0.3)' }}
                                      className="absolute top-0 left-0 w-full h-full"/>

                                <View className="absolute left-0 w-full h-2/3 flex-col justify-center items-center">
                                    <Text style={{ fontSize: 200, fontFamily: 'bebas' }}
                                          className="text-white text-center font-bold mx-4 mt-4"
                                          numberOfLines={1}
                                          adjustsFontSizeToFit={true}>
                                        HEY {user.first_names.toUpperCase()}!
                                    </Text>
                                    <ShadowText text="HUNGRY?"/>
                                </View>
                            </View>
                        </TabView.Item>
                        <TabView.Item style={{ backgroundColor: 'coral', width: '100%', height: '100%' }}>
                            <View className="w-full h-full ">
                                <Image style={{ flex: 1, height: undefined, width: undefined, top: 0, left: 0 }}
                                       source={require('@/assets/images/banners/curry_banner.png')}/>
                                <View style={{ backgroundColor: 'rgba(0, 0, 0, 0.3)' }}
                                      className="absolute top-0 left-0 w-full h-full"/>

                                <View
                                    className="absolute top-0 left-0 w-full h-2/3 flex-col justify-center items-center">
                                    <Text style={{ fontSize: 200, fontFamily: 'bebas' }}
                                          className="text-white text-center font-bold px-4 mt-4"
                                          numberOfLines={1}
                                          adjustsFontSizeToFit={true}>
                                        KEEP CALM
                                    </Text>
                                    <Text style={{ fontFamily: 'bebas' }}
                                          className="text-white text-center font-bold text-3xl w-4/5 mt-2">
                                        AND
                                    </Text>
                                    <ShadowText text="CURRY ON!"/>

                                </View>
                            </View>
                        </TabView.Item>
                        <TabView.Item style={{ width: '100%', height: '100%' }}>
                            <View className="w-full h-full">
                                <Image style={{ flex: 1, height: undefined, width: undefined, top: 0, left: 0 }}
                                       source={require('@/assets/images/banners/naan_banner.jpg')}/>
                                <View style={{ backgroundColor: 'rgba(0, 0, 0, 0.3)' }}
                                      className="absolute top-0 left-0 w-full h-full"/>

                                <View
                                    className="absolute top-0 left-0 w-full h-2/3 flex-col justify-center items-center">
                                    <Text style={{ fontSize: 200, fontFamily: 'bebas' }}
                                          className="text-white text-center font-bold w-4/5 mt-4"
                                          numberOfLines={1}
                                          adjustsFontSizeToFit={true}>
                                        NAAN-STOP
                                    </Text>
                                    <ShadowText text="FLAVOUR!"/>

                                </View>
                            </View>
                        </TabView.Item>
                        <TabView.Item style={{ backgroundColor: 'darkslateblue', width: '100%', height: '100%' }}>
                            <View className="w-full h-full ">
                                <Image style={{ flex: 1, height: undefined, width: undefined, top: 0, left: 0 }}
                                       source={require('@/assets/images/banners/traditional_food_banner.jpg')}/>
                                <View style={{ backgroundColor: 'rgba(0, 0, 0, 0.3)' }}
                                      className="absolute top-0 left-0 w-full h-full"/>

                                <View
                                    className="absolute top-0 left-0 w-full h-2/3 flex-col justify-center items-center">
                                    <Text style={{ fontSize: 200, fontFamily: 'bebas' }}
                                          className="text-white text-center font-bold w-4/5 mt-4"
                                          numberOfLines={1}
                                          adjustsFontSizeToFit={true}>
                                        HEY, DON'T
                                    </Text>
                                    <ShadowText text="DAAL-AY!"/>

                                </View>
                            </View>
                        </TabView.Item>
                    </TabView>

                    <View className="absolute bottom-4 w-full flex-row justify-center items-center">
                        <Indicator isFocused={index === 0} onPress={() => setIndex(0)}/>
                        <Indicator isFocused={index === 1} onPress={() => setIndex(1)}/>
                        <Indicator isFocused={index === 2} onPress={() => setIndex(2)}/>
                        <Indicator isFocused={index === 3} onPress={() => setIndex(3)}/>
                    </View>

                    <View className="absolute bottom-0 left-0 w-full h-1/3 flex-col justify-start items-center">

                        <TouchableOpacity onPress={() => { navigation.navigate('/order') }}
                                          className="m-4 w-4/5">
                            <LinearGradient colors={['#47ba82', '#3c6ce6']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                                            className="rounded-full border-4 border-white">
                                <Text style={{ color: colors.linkText }}
                                      className="text-center text-2xl font-extrabold py-4 px-8">
                                    Order Now
                                </Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    </View>
                </View>

                {currentOrders !== null && currentOrders.length > 0? (
                    <LinearGradient style={shadowStyle}
                                    className="m-4 rounded-3xl flex-col justify-center"
                                    colors={['#eccd3c', '#08a267']}
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 0.5, y: 1 }}>
                        <View style={{ backgroundColor: colors.card }}
                              className="m-2 pb-2 pt-4 rounded-2xl">
                            <Text className="font-extrabold text-xl pl-4 py-2"
                                  style={textStyle}>Live Orders</Text>
                            {currentOrders.map((order) => (
                                <LiveOrderAccordion key={order.id} order={order}/>
                            ))}

                        </View>
                    </LinearGradient>
                ) : null}


                <View className="my-3">
                    {
                        featured.map((item, index) =>
                            <FeaturedRow key={index}
                                         title={item.title}
                                         items={item.items}
                                         description={item.description}/>
                        )
                    }
                </View>
                <View className="w-full h-64"/>

            </ScrollView>
        </View>
    )
}