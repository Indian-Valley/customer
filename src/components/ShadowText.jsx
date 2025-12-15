import { Text, View } from 'react-native'

export default function ShadowText({text}) {
    return (
        <View className='mx-4 '>

            <Text style={{ fontSize: 200, fontFamily: 'ShantellSansExtraBold' }}
                  className="text-lime-800 absolute left-1 top-1 text-center"
                  numberOfLines={1}
                  adjustsFontSizeToFit={true}>{text}</Text>
            <Text style={{ fontSize: 200, fontFamily: 'ShantellSansExtraBold' }}
                  className="text-lime-400 absolute text-center"
                  numberOfLines={1}
                  adjustsFontSizeToFit={true}>{text}</Text>
            <Text style={{ fontSize: 200, fontFamily: 'ShantellSansExtraBold' }}
                  className="text-white text-cente -left-1 -top-1"
                  numberOfLines={1}
                  adjustsFontSizeToFit={true}>{text}</Text>
        </View>
    )
}