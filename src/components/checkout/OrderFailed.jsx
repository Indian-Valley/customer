import Badge from '@/src/components/ui/Badge'
import Button from '@/src/components/ui/Button'
import Text from '@/src/components/ui/Text'
import { info } from '@/src/constants'
import { useLayout } from '@/src/contexts/LayoutContext'
import { callRestaurant } from '@/src/utils/links'
import { StyleSheet, View } from 'react-native'

/** By this point a card has been charged, so trying again would mean paying twice. */
export default function OrderFailed({ paidByCard, onRetry, onLeave }) {

    const { insets } = useLayout()

    return (
        <View style={[styles.page, { paddingLeft: insets.left + 24, paddingRight: insets.right + 24 }]}>
            <View style={styles.content}>
                <Badge icon="emoticon-sad-outline" tone="danger"/>
                <View style={styles.words}>
                    <Text variant="title" center accessibilityRole="header">Your order didn't go through</Text>
                    <Text tone="muted" center>
                        {paidByCard?
                            `Your card may already have been charged, so please don't order again yet. Call us on ${info.phone} and we'll sort it out.` :
                            `You haven't paid anything. Please try again, or call us on ${info.phone} to order.`}
                    </Text>
                </View>
                <View style={styles.buttons}>
                    {!paidByCard && <Button title="Try again" icon="refresh" onPress={onRetry}/>}
                    <Button title="Call us" icon="phone" variant={paidByCard? 'primary' : 'soft'} onPress={callRestaurant}/>
                    <Button title="Back to home" variant="plain" onPress={onLeave}/>
                </View>
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    page: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    content: { width: '100%', maxWidth: 420, alignItems: 'center', gap: 24 },
    words: { gap: 8 },
    buttons: { alignSelf: 'stretch', gap: 10 }
})
