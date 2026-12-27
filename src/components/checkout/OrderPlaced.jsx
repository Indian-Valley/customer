import Badge from '@/src/components/ui/Badge'
import Button from '@/src/components/ui/Button'
import Card from '@/src/components/ui/Card'
import Header from '@/src/components/ui/Header/Header'
import Row, { Divided } from '@/src/components/ui/Row'
import { PageScroll } from '@/src/components/ui/Screen'
import Text from '@/src/components/ui/Text'
import { info } from '@/src/constants'
import { useLayout } from '@/src/contexts/LayoutContext'
import { gradients } from '@/src/theme'
import { addressText, addressTitle } from '@/src/utils/address'
import { cheer } from '@/src/utils/haptics'
import { callRestaurant } from '@/src/utils/links'
import { money } from '@/src/utils/orders'
import { startShower } from '@/src/utils/shower'

import { LinearGradient } from 'expo-linear-gradient'
import { useEffect } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, { ZoomIn } from 'react-native-reanimated'

/** `order` is what was sent to the restaurant, and `times` what orderTimes() gave when it was placed. */
export default function OrderPlaced({ order, address, times, onLeave }) {

    const { wide } = useLayout()

    useEffect(() => {
        cheer()
        startShower('confetti')
    }, [])

    const isDelivery = order.is_delivery
    const total = money(order.total_price)
    const time = `${order.is_asap? 'Around ' : ''}${order.target_time}${times.tomorrow? ' tomorrow' : ''}`

    const thanks = (
        <LinearGradient colors={gradients.brand} end={{ x: 1, y: 1 }} style={[styles.thanks, wide && styles.fill]}>
            <Animated.View entering={ZoomIn.springify(600).dampingRatio(0.5).delay(150)}><Badge icon="pot-steam" tone="onFill" size={104}/></Animated.View>
            <View style={styles.words}>
                <Text variant="display" center style={styles.white} accessibilityRole="header">Thank you!</Text>
                <Text center style={styles.white}>
                    {order.is_asap && !times.closed?
                        'We\'ve got your order and we\'re getting started.' :
                        'We\'ve got your order and we\'ll have it ready for you.'}
                </Text>
            </View>
            <View style={styles.time}>
                <Text style={styles.timeLabel}>{isDelivery? 'With you' : 'Ready to collect'}</Text>
                <Text variant="title" center style={styles.timeText}>{time}</Text>
            </View>
        </LinearGradient>
    )

    const summary = (<>
        <Card title="Your order" padded={false}>
            <Divided>
                {isDelivery?
                    <Row icon="moped" title={`Delivery to ${addressTitle(address)}`} subtitle={addressText(address)}/> :
                    <Row icon="food-takeout-box" title="Collection" subtitle={`${info.location.address.line2}, ${info.location.address.town}`}/>}
                {order.payment_method === 'CARD'?
                    <Row icon="credit-card-outline" title={`${total} paid`} subtitle={isDelivery? 'Nothing to pay at the door' : 'Nothing to pay when you collect'}/> :
                    <Row icon="cash" title={`${total} to pay in cash`} subtitle={isDelivery? 'Please have it ready for the driver' : 'When you collect'}/>}
                {order.points_earned > 0 && <Row icon="star-circle" tone="gold" title={`${order.points_earned} points earned`} subtitle="Every 500 takes £5 off"/>}
            </Divided>
        </Card>
        <Card padded={false}>
            <Row icon="phone-outline" title="Something not right?" subtitle={`Call us on ${info.phone}`} external onPress={callRestaurant}/>
        </Card>
        <Button title="Follow your order" onPress={onLeave}/>
    </>)

    return (
        <View style={styles.fill}>
            <Header title="Order placed"/>
            <PageScroll maxWidth={wide? 960 : 560} centred={wide}>
                {wide? (
                    <View style={styles.columns}>
                        <View style={styles.fill}>{thanks}</View>
                        <View style={[styles.fill, styles.summary]}>{summary}</View>
                    </View>
                ) : (<>{thanks}{summary}</>)}
            </PageScroll>
        </View>
    )
}

const styles = StyleSheet.create({
    fill: { flex: 1 },
    columns: { flexDirection: 'row', gap: 20 },
    summary: { gap: 16 },
    thanks: { alignItems: 'center', justifyContent: 'center', gap: 20, padding: 28, borderRadius: 28 },
    words: { maxWidth: 270, gap: 4 },
    white: { color: '#fff' },
    time: { alignItems: 'center', paddingHorizontal: 26, paddingVertical: 12, borderRadius: 20, backgroundColor: 'rgba(255, 255, 255, 0.94)' },
    timeLabel: { color: '#4C6340', fontSize: 13, lineHeight: 18 },
    timeText: { color: '#24401A' }
})
