import ApiManager from '@/src/apiManager/apiManager'
import Header from '@/src/components/Header'
import OrderAccordion from '@/src/components/order/OrderAccordion'
import { useAuth } from '@/src/contexts/AuthContexts'
import { useTheme } from '@/src/contexts/ThemeContext'
import { Icon } from '@rneui/themed'
import { useEffect, useState } from 'react'
import { ActivityIndicator, Alert, ScrollView, Text, View } from 'react-native'


export default function OrderHistoryScreen() {

    const { colors, textStyle, backgroundStyle } = useTheme()

    const { user, userDataLoading } = useAuth()
    const [loading, setLoading] = useState(true)
    const [prevOrders, setPrevOrders] = useState([])

    useEffect(() => {
        if (!userDataLoading) {
            setLoading(true)

            async function getPreviousOrders() {
                const res = await ApiManager.getPreviousOrders(user.customer_id)
                if (res.success) {
                    setPrevOrders(res.data)
                } else {
                    console.log('error: ', res)
                    Alert.alert('Error', 'Failed to get previous orders')
                }
                setLoading(false)
            }

            getPreviousOrders()
        }
    }, [userDataLoading])

    return (
        <View style={backgroundStyle} className="flex-1">
            <Header title="Previous Orders" hasBack={true} showAccount={true}/>

            {userDataLoading || loading? (
                <View className='flex-row justify-center bottom-2 rounded-3xl mx-auto py-4'>
                    <ActivityIndicator className="m-4"
                                       size="large"/>
                </View>
            ) : prevOrders.length === 0? (
                <View className="flex-1">
                    <View className="flex-col items-center justify-center my-auto">
                        <Icon name="manage-search" size={64} color={colors.text}/>
                        <Text style={textStyle}
                              className="font-bold m-4 text-xl">
                            No Previous Orders Found
                        </Text>

                    </View>
                </View>
            ) : (<>
                <ScrollView className="p-4">
                    {
                        prevOrders.map((order, index) =>
                            <OrderAccordion key={order.id} order={order}/>
                        )
                    }

                </ScrollView>
            </>)}
        </View>
    )
}