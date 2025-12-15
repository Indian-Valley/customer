import Header from '@/src/components/Header'
import MenuDivider from '@/src/components/MenuDivider'
import { info } from '@/src/constants'
import { useTheme } from '@/src/contexts/ThemeContext'
import { emptyCart } from '@/src/slices/cartSlice'
import { selectOrderTime } from '@/src/slices/orderDetailsSlice'

import { Icon } from '@rneui/themed'
import { LinearGradient } from 'expo-linear-gradient'
import { Link, useRouter } from 'expo-router'
import React, { useEffect } from 'react'
import { Image, Linking, Text, TouchableOpacity, View } from 'react-native'
import { useDispatch, useSelector } from 'react-redux'


export default function OrderConfirmationScreen() {

    const router = useRouter()
    const dispatch = useDispatch()
    const { colors, textStyle, shadowStyle, backgroundStyle } = useTheme()

    const orderTime = useSelector(selectOrderTime)
    useEffect(() => {
        dispatch(emptyCart())
    })

    return (
        <View style={backgroundStyle} className="flex-1">
            <Header title="Order Placed" hasBack={true} showAccount={false} backPress={() => {
                try {
                    router.dismiss()
                    router.navigate('/home')
                } catch (e) {
                    console.log(e)
                }
            }}/>

            <LinearGradient style={shadowStyle}
                            className="m-auto p-2 rounded-3xl flex-col justify-center"
                            colors={['#eca33c', '#08a267', '#522dea']}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 0.5, y: 1 }}>
                <View style={{ backgroundColor: colors.card }} className="p-4 rounded-2xl w-3/4">
                    <Text style={textStyle} className="font-extrabold text-3xl text-center my-4">
                        Thank You for Ordering!
                    </Text>
                    <MenuDivider/>
                    <Text style={textStyle} className=" text-center my-2">
                        Enable notifications to alert you when your order status changes:
                        <Link style={{ color: colors.link, fontWeight: 'bold' }}
                              href="../more/settings">
                            Notifications
                        </Link>
                    </Text>
                </View>
            </LinearGradient>

            <View className="flex-row justify-between px-5">

            </View>

            <View className="flex-row justify-between px-5 pt-10">
                <View>
                    <Text style={textStyle} className="text-lg font-semibold">
                        Estimated Arrival
                    </Text>
                    <Text style={textStyle} className="text-3xl font-extrabold">
                        {orderTime}
                    </Text>
                    <Text style={textStyle} className="mt-2 font-semibold">
                        Your order will be with you soon!
                    </Text>
                </View>
                <Image className="w-24 h-24" source={require('@/assets/images/cooking.gif')}/>
            </View>

            <TouchableOpacity style={{ backgroundColor: colors.help }}
                              onPress={() => {
                                  Linking.openURL(`tel:${info.phone}`)
                              }}
                              className="pl-6 pr-8 flex-row justify-between items-center rounded-full m-4">
                <View className="flex-1 ml-3 py-4">
                    <Text className="text-white text-xs">Need some help?</Text>
                    <Text className="-mt-1 text-white text-xl font-bold">Contact Us</Text>
                </View>

                <Icon name="phone" color={colors.link} size={24}/>
            </TouchableOpacity>

            <View className="h-8"></View>

        </View>
    )
}