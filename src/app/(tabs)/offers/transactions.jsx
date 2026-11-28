import ApiManager from '@/src/apiManager/apiManager'
import Header from '../../../components/ui/Header/Header'
import { useAuth } from '@/src/contexts/AuthContexts'
import { useTheme } from '@/src/contexts/ThemeContext'
import { Icon } from '@rneui/themed'

import { useEffect, useState } from 'react'
import { ActivityIndicator, Text, View } from 'react-native'

export default function PointsTransactionsScreen() {

    const [transactions, setTransactions] = useState([])

    const [loading, setLoading] = useState(false)

    const { colors, textStyle, backgroundStyle } = useTheme()

    const { user } = useAuth()

    const shortenDate = (date) => {
        const d = new Date(date)
        return d.toLocaleDateString()
    }

    async function fetchTransactions() {
        setLoading(true)

        const res = await ApiManager.getPointsTransactions(user.customer_id)
        if (res.success) {
            setTransactions(res.data)
        } else {
            console.log('error: ', res)
        }

        setLoading(false)
    }

    useEffect(() => {
        fetchTransactions()
    }, [])

    return (
        <View style={backgroundStyle} className="flex-1">
            <Header title="Points Transactions" hasBack={true} useSafeArea={true}/>

            {loading? (
                <View className="flex-1 items-center">
                    <ActivityIndicator className="p-4 m-4"/>
                </View>
            ) : (
                 <View>
                     {transactions.length > 0? (
                         <View key={-1} style={{ backgroundColor: colors.card }}
                               className="mt-4 border-y-2 border-gray-500">
                             <View className="p-4 flex-row justify-between items-center border-b border-gray-500">
                                 <Text style={textStyle} className="font-bold">Date</Text>
                                 <Text style={textStyle} className="font-bold">Description</Text>
                                 <Text style={textStyle} className="font-bold">Amount</Text>
                             </View>

                             {transactions.map((transaction, index) => (
                                 <View key={transaction.id}>
                                     <View className="p-4 flex-row justify-between items-center m-2 rounded-2xl"
                                           style={{ backgroundColor: colors.background + '44' }}>
                                         <Text style={textStyle} className="w-1/4"
                                               numberOfLines={1}>{shortenDate(transaction.time).trim()}</Text>
                                         <Text style={textStyle} className="px-2 w-1/2">{transaction.description}</Text>
                                         <Text style={textStyle}
                                               className="pl-2 w-1/4 text-right">{transaction.amount} points</Text>
                                     </View>
                                 </View>
                             ))}
                         </View>
                     ) : (
                          <View className="p-6 m-2 flex-col gap-6 items-center">

                              <Icon name="search" size={32} color={colors.text}/>
                              <Text style={textStyle} className="font-bold text-lg">No points history!</Text>
                              <Text style={textStyle} className="opacity-70 text-center">Place an order to earn
                                  points!{'\n'}Points can be redeemed at checkout for a discount!</Text>
                          </View>
                      )}
                 </View>
             )}
        </View>
    )
}