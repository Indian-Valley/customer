
import { StatusBar } from 'expo-status-bar'
import { ActivityIndicator, Appearance, Image, Text, View } from 'react-native'
import { lightTheme, darkTheme } from '@/src/theme'

export default function LoadingScreen({ loadingText= "Connecting to server..."}) {


    const darkMode = Appearance.getColorScheme() === 'dark'

    return (
        <View style={{ backgroundColor : darkMode? darkTheme.colors.background: lightTheme.colors.background }}
              className="flex-1 justify-center items-center">
            <StatusBar style="auto"/>

            <View className="w-3/4 h-1/2 m-auto">
                <Image style={{ flex: 1, height: undefined, width: undefined }}
                       source={darkMode? require('@/assets/images/logos/logo-wide-dark.png') : require('@/assets/images/logos/logo-wide.png')}
                       resizeMode="contain"/>
            </View>
            <Text className='m-4 text-sm text-center'
                  style={{color: darkMode? darkTheme.colors.text: lightTheme.colors.text}}>
                {loadingText}
            </Text>
            <ActivityIndicator className="m-4"
                               size="large" color={darkMode? darkTheme.colors.text: lightTheme.colors.text} />

        </View>
    )
}