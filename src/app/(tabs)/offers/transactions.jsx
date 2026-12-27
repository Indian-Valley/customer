import ApiManager from '@/src/apiManager/apiManager'
import { Empty, Loading } from '@/src/components/ui/Feedback'
import Group from '@/src/components/ui/Group'
import Row from '@/src/components/ui/Row'
import Screen from '@/src/components/ui/Screen'
import Text from '@/src/components/ui/Text'
import { useAuth } from '@/src/contexts/AuthContexts'
import { formatDay } from '@/src/utils/formatter'

import { useRouter } from 'expo-router'
import { useCallback, useEffect, useState } from 'react'
import { StyleSheet } from 'react-native'

export default function PointsHistoryScreen() {

    const { user } = useAuth()
    const customerId = user?.customer_id
    const router = useRouter()

    const [transactions, setTransactions] = useState(null) // null until loaded
    const [failed, setFailed] = useState(false)

    const load = useCallback(async () => {
        if (!customerId) return
        setFailed(false)
        try {
            const res = await ApiManager.getPointsTransactions(customerId)
            if (!res.success) throw new Error(res.error)
            setTransactions(res.data)
        } catch (err) {
            console.log('Failed to load points', err)
            setFailed(true)
        }
    }, [customerId])

    useEffect(() => { load() }, [load])

    return (
        <Screen title="Points history" hasBack>
            {failed? (
                <Empty icon="wifi-off" title="We couldn't load your points" action={{ title: 'Try again', onPress: load }}/>
            ) : transactions === null? (
                <Loading/>
            ) : transactions.length === 0? (
                <Empty icon="star-outline"
                       title="No points yet"
                       text="You'll earn 10 points for every £1 you spend in the app."
                       action={{ title: 'Order now', onPress: () => router.navigate('/order') }}/>
            ) : (
                <Group>
                    {transactions.map(({ id, amount, description, time }) => (
                        <Row key={id}
                             icon={amount > 0? 'plus' : 'gift-outline'}
                             tone={amount > 0? 'accent' : 'gold'}
                             title={description}
                             subtitle={formatDay(time)}
                             right={<Text variant="label" tone={amount > 0? 'accent' : 'gold'} style={styles.amount}>
                                 {amount > 0? '+' : '−'}{Math.abs(amount)}
                             </Text>}/>
                    ))}
                </Group>
            )}
        </Screen>
    )
}

const styles = StyleSheet.create({
    amount: { fontVariant: ['tabular-nums'] }
})
