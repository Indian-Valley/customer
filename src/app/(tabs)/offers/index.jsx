import Points from '@/src/components/offers/Points'
import Card from '@/src/components/ui/Card'
import Icon, { IconTile } from '@/src/components/ui/Icon'
import Screen from '@/src/components/ui/Screen'
import Text from '@/src/components/ui/Text'
import { useLayout, WIDE_PAGE } from '@/src/contexts/LayoutContext'
import { get } from '@/src/storage'
import { gradients } from '@/src/theme'
import { COLLECTION_OFFER } from '@/src/utils/offers'

import { LinearGradient } from 'expo-linear-gradient'
import { useEffect, useState } from 'react'
import { StyleSheet, View } from 'react-native'

const HOW_IT_WORKS = [
    { icon: 'shopping', title: 'Order in the app', text: 'Delivery or collection' },
    { icon: 'star-circle', title: 'Earn 10 points for every £1', text: 'Added as soon as you order' },
    { icon: 'gift-outline', title: 'Spend them at checkout', text: 'Every 500 points takes £5 off' }
]

export default function OffersScreen() {

    const { wide, compact } = useLayout()

    const [freeDeliveryFrom, setFreeDeliveryFrom] = useState(15)
    useEffect(() => {
        get('Minimum Delivery').then(value => { if (value) setFreeDeliveryFrom(Number(value)) })
    }, [])

    const offers = [
        {
            icon: 'moped',
            colours: gradients.lagoon,
            title: 'Free delivery',
            text: `On orders of £${freeDeliveryFrom} or\u00a0more.`,
            note: 'Taken off for you at checkout'
        },
        {
            icon: 'cash',
            colours: gradients.sky,
            title: '10% off collection',
            text: `When you collect and pay cash, on orders of £${COLLECTION_OFFER.from}\u00a0or\u00a0more.`,
            note: 'Taken off for you at checkout. Set meals aren\'t included.'
        },
        {
            icon: 'silverware-variant',
            colours: gradients.berry,
            title: 'Banquet nights',
            text: 'Wednesdays and Sundays: popadom and chutney, starter, main, side dish, and rice or naan, from\u00a0£18.95.',
            note: 'Dine in only. King prawn, mixed grill, lamb chops and salmon cost £3 extra.'
        }
    ]

    return (
        <Screen title="Offers and rewards" maxWidth={wide? WIDE_PAGE : 680}>
            <View style={wide && styles.row}>
                <View style={wide && styles.points}><Points/></View>
                <View style={wide? styles.how : styles.gapAbove}><HowItWorks/></View>
            </View>

            <Text variant="title" accessibilityRole="header" style={styles.heading}>Special offers</Text>
            <View style={[styles.offers, !compact && styles.row]}>
                {offers.map(offer => <Offer key={offer.title} {...offer}/>)}
            </View>
        </Screen>
    )
}

function HowItWorks() {
    return (
        <Card title="How it works" style={styles.fill}>
            <View style={styles.steps}>
                {HOW_IT_WORKS.map(({ icon, title, text }) => (
                    <View key={title} style={styles.step}>
                        <IconTile name={icon} tone="gold"/>
                        <View style={styles.fill}>
                            <Text variant="label">{title}</Text>
                            <Text variant="small">{text}</Text>
                        </View>
                    </View>
                ))}
            </View>
        </Card>
    )
}

function Offer({ icon, colours, title, text, note }) {
    const { compact } = useLayout()
    return (
        <LinearGradient colors={colours} end={{ x: 1, y: 1 }} style={[styles.offer, !compact && styles.offerColumn]}>
            <Icon name={icon} size={150} color="rgba(255, 255, 255, 0.1)" style={styles.watermark}/>
            <View style={styles.offerIcon}><Icon name={icon} size={26} color="#fff"/></View>
            <View style={styles.offerWords}>
                <Text variant="display" style={styles.offerTitle}>{title}</Text>
                <Text style={styles.white}>{text}</Text>
            </View>
            <Text variant="small" style={styles.offerNote}>{note}</Text>
        </LinearGradient>
    )
}

const styles = StyleSheet.create({
    fill: { flex: 1 },
    row: { flexDirection: 'row', alignItems: 'stretch', gap: 16 },
    points: { flex: 3 },
    how: { flex: 2 },
    gapAbove: { marginTop: 16 },
    steps: { gap: 14 },
    step: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    heading: { marginTop: 12 },
    offers: { gap: 16 },
    offer: { minHeight: 180, gap: 14, padding: 20, borderRadius: 24, overflow: 'hidden' },
    offerColumn: { flex: 1, minHeight: 250 },
    watermark: { position: 'absolute', right: -28, bottom: -30 },
    offerIcon: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255, 255, 255, 0.18)' },
    offerWords: { flex: 1, gap: 4 },
    offerTitle: { color: '#fff', fontSize: 24, lineHeight: 32 },
    offerNote: { color: 'rgba(255, 255, 255, 0.86)' },
    white: { color: '#fff' }
})
