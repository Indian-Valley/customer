import Costs from '@/src/components/orders/Costs'
import Button from '@/src/components/ui/Button'
import Icon, { IconTile } from '@/src/components/ui/Icon'
import Text from '@/src/components/ui/Text'
import { useTheme } from '@/src/contexts/ThemeContext'
import useOrderAgain from '@/src/hooks/useOrderAgain'
import { fullAddress } from '@/src/utils/address'
import { formatDateTime } from '@/src/utils/formatter'
import { callRestaurant } from '@/src/utils/links'
import { displayName } from '@/src/utils/menu'
import { dueTime, itemCount, itemsPreview, money, orderCosts, orderProgress } from '@/src/utils/orders'
import { useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'

/** One order in a list; press it to see what was in it. `live` orders also show how far along they are. */
export default function OrderRow({ order, address, live = false, startOpen = false }) {

    const { colors } = useTheme()
    const [open, setOpen] = useState(startOpen)
    const orderAgain = useOrderAgain()

    const progress = orderProgress(order)
    const count = itemCount(order)

    return (
        <View>
            <Pressable onPress={() => setOpen(!open)}
                       accessibilityRole="button"
                       accessibilityState={{ expanded: open }}
                       style={({ pressed }) => [styles.row, { opacity: pressed? 0.55 : 1 }]}>
                <IconTile name={live? progress.icon : order.is_delivery? 'moped' : 'food-takeout-box'}/>
                <View style={styles.fill}>
                    <View style={styles.line}>
                        <Text variant="label" style={styles.fill}>{live? progress.text : `Order #${order.id}`}</Text>
                        <Text variant="label" style={styles.amount}>{money(order.total_price)}</Text>
                    </View>
                    <Text variant="small" numberOfLines={1}>
                        {live? `Order #${order.id} · ${dueTime(order)}` : formatDateTime(order.created_at)}
                    </Text>
                    {!live && !open && <Text variant="small" numberOfLines={1}>{itemsPreview(order)}</Text>}
                </View>
                <Icon name={open? 'chevron-up' : 'chevron-down'} color={colors.muted}/>
            </Pressable>

            {live?
                <Progress {...progress} isDelivery={order.is_delivery}/> :
                !open && <Button small variant="soft" icon="refresh" title="Order again" style={styles.again} onPress={() => orderAgain(order, address)}/>}

            {open && (
                <View style={styles.details}>
                    <View style={[styles.items, { backgroundColor: colors.field }]}>
                        {order.items.map((item, i) => (
                            <View key={i} style={styles.item}>
                                <Text variant="small" tone="accent" style={styles.quantity}>{item.quantity}×</Text>
                                <Text variant="small" tone="text" style={styles.fill}>{displayName(item.name)}</Text>
                                <Text variant="small" style={styles.amount}>{money(item.price * item.quantity)}</Text>
                            </View>
                        ))}
                    </View>

                    <Costs {...orderCosts(order)}/>

                    <Detail icon={order.is_delivery? 'map-marker-outline' : 'storefront'}
                            title={order.is_delivery? 'Delivery' : 'Collection'}
                            text={order.is_delivery?
                                address? fullAddress(address) : 'To an address you have since deleted' :
                                'From the restaurant'}/>
                    <Detail icon={order.payment_method === 'CARD'? 'credit-card-outline' : 'cash'}
                            title={order.payment_method === 'CARD'? 'Paid online' : 'Cash'}
                            text={live && order.payment_method !== 'CARD'?
                                `${money(order.total_price)} to pay when you ${order.is_delivery? 'get' : 'collect'} it` : `${count} ${count === 1? 'item' : 'items'}`}/>

                    {live?
                        <Button small variant="soft" icon="phone" title="Call us about this order" onPress={callRestaurant}/> :
                        <Button small icon="refresh" title="Order again" onPress={() => orderAgain(order, address)}/>}
                </View>
            )}
        </View>
    )
}

function Detail({ icon, title, text }) {
    const { colors } = useTheme()
    return (
        <View style={styles.detail}>
            <Icon name={icon} size={20} color={colors.muted}/>
            <Text variant="small" style={styles.fill}>
                <Text variant="small" tone="text" style={styles.detailTitle}>{title}</Text>{'  '}{text}
            </Text>
        </View>
    )
}

function Progress({ step, text, isDelivery }) {
    const { colors } = useTheme()
    const steps = [step === 1? text : 'Being prepared', isDelivery? 'On its way' : 'Ready', isDelivery? 'Delivered' : 'Collected']
    return (
        <View style={styles.progress}>
            {steps.map((label, i) => (
                <View key={label} style={styles.step}>
                    <View style={[styles.bar, { backgroundColor: i < step? colors.accent : colors.field }]}/>
                    <Text variant="caption" center tone={i === step - 1? 'accent' : 'muted'}>{label}</Text>
                </View>
            ))}
        </View>
    )
}

const styles = StyleSheet.create({
    fill: { flex: 1 },
    row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 14 },
    line: { flexDirection: 'row', gap: 8 },
    amount: { fontVariant: ['tabular-nums'] },
    again: { alignSelf: 'flex-start', marginLeft: 68, marginBottom: 16 },
    progress: { flexDirection: 'row', gap: 6, paddingHorizontal: 16, paddingBottom: 16 },
    step: { flex: 1, gap: 6 },
    bar: { height: 5, borderRadius: 3 },
    details: { gap: 14, paddingHorizontal: 16, paddingBottom: 16 },
    items: { gap: 8, padding: 14, borderRadius: 14 },
    item: { flexDirection: 'row', gap: 8 },
    quantity: { minWidth: 26, fontWeight: '700' },
    detail: { flexDirection: 'row', gap: 10 },
    detailTitle: { fontWeight: '700' }
})
