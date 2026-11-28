import { useTheme } from 'src/contexts/ThemeContext'
import React from 'react'
import { StyleSheet, TextInput, View } from 'react-native'

export default function Input(props) {
    const { colors, textStyle, boxShadowLargeStyle } = useTheme()

    return (
        <View style={[{ borderWidth: 0, backgroundColor: colors.card }, boxShadowLargeStyle]}
              className="flex-row rounded-2xl items-center px-4 mx-2 my-2">
            {props.icon? props.icon : null}

            <TextInput className="py-3 items-center ml-2 flex-1"
                       placeholderTextColor={colors.defaultText}
                       style={textStyle}
                       {...props}/>
        </View>
    )
}