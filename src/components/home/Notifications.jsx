import { Empty, Loading } from '@/src/components/ui/Feedback'
import Sheet from '@/src/components/ui/Sheet'
import { Divided } from '@/src/components/ui/Row'
import { IconTile } from '@/src/components/ui/Icon'
import Text from '@/src/components/ui/Text'
import { formatDateTime, formatTime } from '@/src/utils/formatter'
import { orderStatus } from '@/src/utils/orders'
import { useMemo } from 'react'
import { StyleSheet, View } from 'react-native'

const LOOKS = {
    PROMO: { icon: 'ticket-percent', tone: 'gold' },
    MENU_UPDATE: { icon: 'silverware-fork-knife', tone: 'accent' },
    EVENT: { icon: 'calendar-star', tone: 'gold' }
}
const OTHER = { icon: 'bullhorn-outline', tone: 'accent' }

const groupByAge = notifications => {
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const lastWeek = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7)

    const groups = { 'Today': [], 'Last 7 days': [], 'Older': [] }
    for (const item of notifications) {
        const date = new Date(item.created_at)
        groups[date >= today? 'Today' : date >= lastWeek? 'Last 7 days' : 'Older'].push(item)
    }
    return Object.entries(groups).filter(([, items]) => items.length > 0)
}

/** The list behind the bell. `items` is null while loading. */
export default function Notifications({ items, visible, onClose }) {

    const groups = useMemo(() => groupByAge(items ?? []), [items])

    return (
        <Sheet title="Notifications" visible={visible} onClose={onClose}>
            {items === null && <Loading/>}
            {items?.length === 0 && <Empty icon="bell-outline" title="No notifications" text="Order updates and news from us will show up here."/>}

            {groups.map(([title, group]) => (
                <View key={title} style={styles.group}>
                    <Text variant="eyebrow" style={styles.groupTitle}>{title}</Text>
                    <Divided>
                        {group.map(item => <Notification key={item.id} item={item} timeOnly={title === 'Today'}/>)}
                    </Divided>
                </View>
            ))}
        </Sheet>
    )
}

function Notification({ item, timeOnly }) {
    // An order update's message is just the new status.
    const { icon, tone, title, message } = item.type === 'ORDER_STATUS_UPDATE'?
        { ...orderStatus(item.message), tone: 'accent', title: 'Order update' } :
        { ...LOOKS[item.type] ?? OTHER, ...item }
    return (
        <View style={styles.item}>
            <IconTile name={icon} tone={tone}/>
            <View style={styles.words}>
                <Text variant="label">{title}</Text>
                <Text variant="small">{message}</Text>
                <Text variant="caption" style={styles.time}>{timeOnly? formatTime(item.created_at) : formatDateTime(item.created_at)}</Text>
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    group: { marginHorizontal: -16 },
    groupTitle: { marginLeft: 20 },
    item: { flexDirection: 'row', gap: 12, paddingHorizontal: 20, paddingVertical: 14 },
    words: { flex: 1, gap: 2 },
    time: { marginTop: 2 }
})
