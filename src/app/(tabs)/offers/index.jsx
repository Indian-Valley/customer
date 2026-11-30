import Header from '../../../components/ui/Header/Header'
import { useAuth } from '@/src/contexts/AuthContexts'
import { useTheme } from '@/src/contexts/ThemeContext'
import { Divider, Icon } from '@rneui/themed'
import { LinearGradient } from 'expo-linear-gradient'
import { useRouter } from 'expo-router'
import { useEffect, useState } from 'react'
import { ScrollView, Text, TouchableOpacity, View } from 'react-native'
import { get } from '@/src/storage'


export default function OffersScreen() {

    const { backgroundStyle, textStyle, colors, boxShadowLargeStyle, insetShadowStyle } = useTheme()

    const { user } = useAuth()
    const isGuest = !user?.customer_id

    const navigation = useRouter()

    const [index, setIndex] = useState(0)

    const [minFreeDelivery, setMinFreeDelivery] = useState(12)
    useEffect(() => {
        const getValue = async () => {
            const val = await get('Minimum Delivery')
            setMinFreeDelivery(val)
        }

        getValue()
    })
    const offers = [
        { title: 'FREE DELIVERY', conditionText: `Free Delivery for orders over £${minFreeDelivery}. \n\n*Applies automatically at checkout`, startCol: '#eba220', endCol: '#20791d' },
        { title: '10% OFF ON COLLECTION', conditionText: 'When you order online or in the app and pay cash on collection.\n\n*Applies automatically at checkout.', startCol: '#31dff1', endCol: '#4a3ce6' },
        { title: 'BANQUET MEALS ON WEDNESDAYS AND SUNDAYS', conditionText: 'Banquet is for dine in customers only. \n\nOrder a Poppadom, Starter, Side Dish, Main Dish, Rice or Naan Bread for just £17.95.\n\n*Some dishes carry a surcharge.', startCol: '#8c2df2', endCol: '#f11856' }
    ]

    return (
        <View style={backgroundStyle} className="flex-1">
            <Header title="Special Offers"/>
            <ScrollView>

                <View className="p-4">

                    <Text style={textStyle} className="font-bold text-xl text-center">Valley Rewards</Text>
                    <Text style={textStyle} className="text-sm text-center">Earn points when you order through our app!</Text>
                </View>
                <Divider inset={true} insetType="middle"/>
                <View className="p-4">

                    <View style={[boxShadowLargeStyle, {
                        backgroundColor: colors.card,
                        borderColor: 'gold',
                        shadowColor: 'gold'
                    }]}
                          className="p-4 mx-2 border rounded-3xl">
                        <View className="flex-col items-center justify-center py-4">
                            <Text className="font-extrabold w-1/2 text-center"
                                  style={[textStyle, { fontSize: 100 }]}
                                  numberOfLines={1}
                                  adjustsFontSizeToFit={true}>
                                {user?.points_balance? user.points_balance : '0'}
                            </Text>
                            <View className="flex-row justify-center items-center -mt-2">
                                <Icon name="star" size={24} color="gold"/>
                                <Text className="w-1/4 mx-4 font-bold text-left"
                                      style={[textStyle, { fontSize: 100 }]}
                                      numberOfLines={1}
                                      adjustsFontSizeToFit={true}>Points</Text>
                                <Icon name="star" size={24} color="gold"/>
                            </View>
                        </View>

                        <View className="p-4">
                            <Text style={textStyle} className='text-center'>
                                {isGuest
                                 ? 'Create an account or log in to start earning points on every order!'
                                 : 'You can cash these points in at the checkout to save on your order!'}
                            </Text>
                        </View>

                        <Divider inset={true} insetType="middle"/>

                        <View className="flex-row justify-center items-center mt-4 py-2 rounded-xl" style={[{backgroundColor: colors.link + '11'}, boxShadowLargeStyle]}>
                            <TouchableOpacity className="flex-row items-center"
                                              onPress={() => navigation.push(isGuest? '/login' : '/offers/transactions')}>
                                <Text style={{ color: colors.link }} className="text-center font-bold mx-2">
                                    {isGuest? 'Log In or Sign Up' : 'View Points Transactions'}</Text>
                                <View style={{ backgroundColor: colors.link }} className="rounded-full p-1">
                                    <Icon name="chevron-right" size={24} color={colors.linkText}/>
                                </View>
                            </TouchableOpacity>
                        </View>

                    </View>
                </View>

                <View className="p-4">

                    <Text style={textStyle} className="font-bold text-xl text-center">Special Offers</Text>
                    <Text style={textStyle} className="text-sm text-center">Save money with our special offers!</Text>

                    <View className="p-4">
                        {offers.map((offer, index) => (
                            <LinearGradient key={index}
                                            className="w-full p-2 mb-4 rounded-3xl  flex-col justify-center"
                                            colors={[offer.startCol, offer.endCol]} start={{ x: 0, y: 0 }} end={{ x: 0.5, y: 1 }}>
                                <View className="px-2 mb-2" >
                                    <Text className="font-extrabold text-3xl text-center text-white py-4 ">{offer.title}</Text>
                                </View>
                                <View className="rounded-2xl px-4" style={[{backgroundColor: colors.card + '88'}, insetShadowStyle]}>
                                    <Text style={textStyle} className="text-sm py-4">{offer.conditionText}</Text>
                                </View>
                            </LinearGradient>
                        ))}
                    </View>
                </View>
                <Divider inset={true} insetType="middle"/>
            </ScrollView>


        </View>
    )
}