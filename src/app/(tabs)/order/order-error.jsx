import { info } from '@/src/constants'
import { useTheme } from '@/src/contexts/ThemeContext'

import { Icon } from '@rneui/themed'
import { router } from 'expo-router'
import React from 'react'
import { Image, Linking, Text, TouchableOpacity, View } from 'react-native'


export default function OrderErrorScreen() {
    // const navigation = useRouter()

    const { colors, backgroundStyle } = useTheme()
    return (

        <View style={backgroundStyle} className="flex-1">

            <View className="flex-1 justify-center items-center m-4">
                <View className="rounded-full overflow-hidden m-4">
                    <Image source={require('@/assets/images/crying.gif')} className="w-60 h-60"/>
                </View>
                <Text className="text-red-500 text-center font-bold text-2xl">
                    There was a problem submitting the order.
                </Text>
                <Text className="text-gray-600 text-center font-bold text-sm">
                    Sorry, but please try again or call us
                </Text>


                <View className="w-full my-4 flex-row justify-center items-center">
                    <TouchableOpacity className="my-4 mx-2 p-4 rounded-3xl flex-row items-center"
                                      onPress={() => {
                                          router.dismiss()
                                          router.navigate('/home')
                                      }}
                                      style={{ backgroundColor: colors.link }}>
                        <Icon name="chevron-left" type="material" size={24} color={colors.linkText}/>
                        <Text style={{ color: colors.linkText }} className="ml-2 font-bold text-xl">Home</Text>
                    </TouchableOpacity>

                    <TouchableOpacity className="my-4 mx-2 p-4 rounded-3xl flex-row items-center"
                                      onPress={() => Linking.openURL(`tel:${info.phone}`)}
                                      style={{ backgroundColor: colors.link }}>
                        <Icon name="phone" type="material" size={24} color={colors.linkText}/>
                        <Text style={{ color: colors.linkText }} className="ml-2 font-bold text-xl">Call Us</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>

    )
}