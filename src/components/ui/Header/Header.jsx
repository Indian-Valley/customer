import { StatusBar } from 'expo-status-bar'
import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useTheme } from 'src/contexts/ThemeContext'
import BackButton from './BackButton'

export default function Header({ title, hasBack = false, rightBtn, backPress, useSafeArea = true }) {

    const insets = useSafeAreaInsets()

    const { colors, textStyle } = useTheme()

    return (
        <View className="relative border-gray-500"
              style={{
                  backgroundColor: colors.card,
                  borderBottomWidth: StyleSheet.hairlineWidth,
                  paddingTop: useSafeArea? insets.top : 0
              }}>
            <StatusBar style={colors.statusBar}/>

            <View className="items-center justify-between flex-row">
                {hasBack
                 ? <BackButton backPress={backPress}/>
                 : <View className="w-10 h-10 m-2"/>
                }
                <Text style={textStyle} className="m-2 font-bold text-lg">{title}</Text>

                {rightBtn? rightBtn() : <View className="w-10 h-10 m-2"/>}

            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    // Modal styling
    modalContainer: {
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        borderWidth: 1,
        borderColor: 'rgba(150, 150, 150, 0.2)',
        overflow: 'hidden'
    },
    modalDragHandleContainer: {
        alignItems: 'center',
        paddingTop: 12,
        paddingBottom: 4
    },
    modalDragHandle: {
        width: 40,
        height: 4,
        borderRadius: 2
    },
    modalCloseBtn: {
        width: 32,
        height: 32,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center'
    }
})