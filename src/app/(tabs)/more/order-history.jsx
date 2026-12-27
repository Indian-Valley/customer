import OrderRow from '@/src/components/orders/OrderRow'
import Columns from '@/src/components/ui/Columns'
import { Empty, Loading } from '@/src/components/ui/Feedback'
import Screen from '@/src/components/ui/Screen'
import Text from '@/src/components/ui/Text'
import { useLayout, WIDE_PAGE } from '@/src/contexts/LayoutContext'
import { useTheme } from '@/src/contexts/ThemeContext'
import useOrders from '@/src/hooks/useOrders'

import { useRouter } from 'expo-router'
import { RefreshControl, StyleSheet, View } from 'react-native'

export default function OrderHistoryScreen() {

    const router = useRouter()
    const { colors } = useTheme()
    const { wide } = useLayout()
    const { live, previous, failed, addressOf, refresh, refreshing } = useOrders()

    const list = (title, orders, isLive) => orders.length > 0 && (
        <View style={styles.group}>
            <Text variant="eyebrow" accessibilityRole="header" style={styles.title}>{title}</Text>
            <Columns count={wide? 2 : 1} gap={12}>
                {orders.map(order => <OrderCard key={order.id} live={isLive} order={order} address={addressOf(order)}/>)}
            </Columns>
        </View>
    )

    return (
        <Screen title="Order history"
                hasBack
                maxWidth={wide? WIDE_PAGE : 640}
                contentStyle={styles.page}
                scroll={{ refreshControl: <RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.accent} colors={[colors.accent]}/> }}>
            {failed? (
                <Empty icon="wifi-off" title="We couldn't load your orders" action={{ title: 'Try again', onPress: refresh, loading: refreshing }}/>
            ) : previous === null? (
                <Loading/>
            ) : live.length + previous.length === 0? (
                <Empty icon="receipt-text-outline"
                       title="No orders yet"
                       text="Your orders will show up here once you've placed one."
                       action={{ title: 'Order now', onPress: () => router.navigate('/order') }}/>
            ) : (<>
                {list('Happening now', live, true)}
                {list('Previous orders', previous, false)}
            </>)}
        </Screen>
    )
}

function OrderCard(props) {
    const { cardStyle } = useTheme()
    return <View style={cardStyle}><OrderRow {...props}/></View>
}

const styles = StyleSheet.create({
    page: { gap: 24 },
    group: { gap: 8 },
    title: { marginLeft: 4 }
})
