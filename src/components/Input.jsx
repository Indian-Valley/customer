import { useTheme } from '@/src/contexts/ThemeContext'
import React from 'react'
import { StyleSheet, TextInput, View } from 'react-native'

export default function Input(props) {
    const { colors, textStyle } = useTheme()

    return (
        <View style={{ borderColor: colors.link, borderWidth: StyleSheet.hairlineWidth, backgroundColor: colors.card }}
              className="flex-row rounded-2xl items-center px-4 mx-4 my-2">
            {props.icon? props.icon : null}

            <TextInput className="py-4 items-center ml-2 mr-0 flex-1"
                       placeholderTextColor={colors.defaultText}
                       style={textStyle}
                       {...props}/>
        </View>
    )
}