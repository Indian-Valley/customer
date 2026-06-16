import { useTheme } from '@/src/contexts/ThemeContext'

import { StatusBar } from 'expo-status-bar'

import { ActivityIndicator, Image, View } from 'react-native'


export default function StartScreen() {

    const { dark, backgroundStyle, colors } = useTheme()

    return (
        <View style={backgroundStyle} className="flex-1 justify-center items-center">
            <StatusBar style="auto"/>

            <View className="w-3/4 h-1/2 m-auto">
                <Image style={{ flex: 1, height: undefined, width: undefined }}
                       source={dark? require('@/assets/images/logos/logo-wide-dark.png') : require('@/assets/images/logos/logo-wide.png')}
                       resizeMode="contain"/>
            </View>
            <ActivityIndicator className="m-4"
                               size="large" color={colors.text} />

        </View>
    )
}