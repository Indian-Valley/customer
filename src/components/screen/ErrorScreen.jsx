import { Image, Text, View } from 'react-native'

export default function ErrorScreen({ error }) {

    console.log(error)
    return (
        <View className="flex-1 bg-white p-8 justify-center items-center">
            <Text className="text-red-700 text-center font-bold text-3xl">
                An Error Occurred
            </Text>
            <Image source={require('@/assets/images/crying.gif')}
                   className="w-80 h-80"/>
            <Text className="p-8 text-lg text-gray-600 text-center font-bold">{error}</Text>
        </View>
    )
}