import Badge from '@/src/components/ui/Badge'
import Text from '@/src/components/ui/Text'
import { WHILE_SENDING } from '@/src/constants/fun'
import { useLayout } from '@/src/contexts/LayoutContext'
import { useEffect, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, { FadeIn } from 'react-native-reanimated'

const EACH = 1700 // ms

export default function SendingOrder() {

    const { insets } = useLayout()

    // It's usually done before the second one. On a slow connection, they show it's still going.
    const [message, setMessage] = useState(0)
    useEffect(() => {
        const timer = setInterval(() => setMessage(shown => (shown + 1) % WHILE_SENDING.length), EACH)
        return () => clearInterval(timer)
    }, [])

    return (
        <View style={[styles.page, { paddingLeft: insets.left + 32, paddingRight: insets.right + 32 }]}>
            <Badge icon="chef-hat" busy/>
            <View style={styles.words}>
                <Text variant="title" center accessibilityRole="header">Placing your order</Text>
                <Animated.View key={message} entering={FadeIn.duration(300)}>
                    <Text tone="muted" center>{WHILE_SENDING[message]}</Text>
                </Animated.View>
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    page: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 24 },
    words: { gap: 6 }
})
