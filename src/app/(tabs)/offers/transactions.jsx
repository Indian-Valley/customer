import ApiManager from '@/src/apiManager/apiManager'
import Header from '@/src/components/Header'
import { useAuth } from '@/src/contexts/AuthContexts'
import { Divider } from '@rneui/themed'

import React, { useEffect, useState } from 'react'
import { ActivityIndicator, Text, View } from 'react-native'
import { useTheme } from '@/src/contexts/ThemeContext'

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
            <Header title="Points Transactions" hasBack={true} useSafeArea={false}/>

            {loading? (
                <View className='flex-1 items-center'>
                    <ActivityIndicator className="p-4 m-4" />
                </View>
            ) : (
                <View>
                    {transactions.length > 0? (
                        <View key={-1} style={{ backgroundColor: colors.card }} className='mt-4 border-y-2 border-gray-500'>
                            <View className="p-4 flex-row justify-between items-center border-b border-gray-500">
                                <Text style={textStyle} className='font-bold'>Date</Text>
                                <Text style={textStyle} className='font-bold'>Description</Text>
                                <Text style={textStyle} className='font-bold'>Amount</Text>
                            </View>

                            {transactions.map((transaction, index) => (<>
                                <View key={transaction.id} className="p-4 flex-row justify-between items-center">
                                    <Text style={textStyle}>{shortenDate(transaction.time)}</Text>
                                    <Text style={textStyle}>{transaction.description}</Text>
                                    <Text style={textStyle}>{-transaction.amount} points</Text>
                                </View>
                                <Divider key={index} inset={true} insetType='middle'/>
                            </>))}
                        </View>
                    ) : (
                        <Text>No transactions found</Text>
                    )}
                </View>
            )}
        </View>
    )
}