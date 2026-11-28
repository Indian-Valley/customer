import { TabView } from '@rneui/themed'
import { LinearGradient } from 'expo-linear-gradient'
import { Image, StyleSheet, View } from 'react-native'

export default function HeroTabItem({ image, children }) {

    return (
        <TabView.Item style={{ width: '100%', height: '100%' }}>
            <View className="w-full h-full">
                <Image style={{ flex: 1, height: undefined, width: undefined, top: 0, left: 0 }}
                       source={image}/>
                <LinearGradient
                    colors={['rgba(0,0,0,0.8)', 'rgba(0,0,0,0.15)', 'rgba(0,0,0,0.8)']}
                    style={StyleSheet.absoluteFill}/>

                <View className="absolute left-0 right-0 w-full h-3/4 flex-col justify-center items-center">
                    {children}
                </View>
            </View>
        </TabView.Item>
    )
}