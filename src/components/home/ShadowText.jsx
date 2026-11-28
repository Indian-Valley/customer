import { Text, View, StyleSheet } from 'react-native'

export default function ShadowText({ text }) {


    return (
        <View className="w-11/12 h-1/3 relative items-center justify-center">
            {/* 1. Deep Shadow (Bottom layer) */}
            <Text style={textStyle}
                  className="text-lime-900 absolute left-1 top-1 text-center w-full h-full"
                  numberOfLines={1}
                  adjustsFontSizeToFit={true}>
                {text}
            </Text>

            {/* 2. Mid Shadow */}
            <Text
                style={textStyle}
                className="text-lime-600 absolute left-0 top-0 text-center w-full h-full"
                numberOfLines={1}
                adjustsFontSizeToFit={true}>
                {text}
            </Text>

            {/* 3. Front Text (Top layer) */}
            <Text style={textStyle}
                  className="text-white absolute text-center -left-1 -top-1  w-full h-full"
                  numberOfLines={1}
                  adjustsFontSizeToFit={true}>
                {text}
            </Text>
        </View>
    )
}

const textStyle = StyleSheet.create({
    fontSize: 100,
    fontFamily: 'ShantellSans-ExtraBold'
})