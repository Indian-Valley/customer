import Icon, { IconTile } from '@/src/components/ui/Icon'
import Text from '@/src/components/ui/Text'
import { useTheme } from '@/src/contexts/ThemeContext'

import { useEffect } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, { cancelAnimation, useAnimatedStyle, useDerivedValue, useReducedMotion, useSharedValue, withDelay, withRepeat, withSequence, withSpring, withTiming } from 'react-native-reanimated'

const SWINGS = [-17, 14, -10, 7, -4, 0] // degrees

/**
 * A bell that rings, and the messages that come with it: the ones the customer has chosen, or both
 * until they have. `choice` is one of the NOTIFICATION_CHOICES.
 */
export default function Bell({ active, choice, size, width }) {

    const { colors, raisedStyle } = useTheme()
    const reducedMotion = useReducedMotion()
    const swing = useSharedValue(0)

    const { notificationsEnabled: on, notificationsOffers: offers } = choice?.settings ?? { notificationsEnabled: true, notificationsOffers: true }

    // Again each time another choice is made, as an answer to it.
    useEffect(() => {
        cancelAnimation(swing)
        if (!active || !on || reducedMotion) {
            swing.value = withTiming(0, { duration: 150 })
            return
        }
        const ring = withSequence(...SWINGS.map(angle => withTiming(angle, { duration: 110 })), withDelay(1700, withTiming(0, { duration: 1 })))
        swing.value = withDelay(choice? 0 : 500, withRepeat(ring, -1))
    }, [active, choice, on, reducedMotion])

    const bell = useAnimatedStyle(() => ({ transform: [{ rotate: `${swing.value}deg` }] }))

    return (
        <View style={[styles.area, { width, height: size + 44 }]}>
            <View style={[styles.circle, raisedStyle, { width: size, height: size, borderRadius: size / 2, backgroundColor: colors.card }]}>
                <Animated.View style={[styles.bell, bell]}>
                    <Icon name={on? 'bell' : 'bell-sleep'} size={size * 0.52} color={on? colors.accent : colors.muted}/>
                </Animated.View>
            </View>
            <Message icon="moped" text="Your order is on its way" shown={active && on} wait={500} style={styles.top}/>
            <Message icon="ticket-percent" tone="gold" text="A new offer for you" shown={active && on && offers} wait={850} style={styles.bottom}/>
        </View>
    )
}

function Message({ icon, tone, text, shown, wait, style }) {
    const { colors, raisedStyle } = useTheme()
    const arrival = useDerivedValue(() => shown? withDelay(wait, withSpring(1, { duration: 500, dampingRatio: 0.5 })) : withTiming(0, { duration: 160 }))
    const animated = useAnimatedStyle(() => ({
        opacity: Math.min(1, arrival.value * 1.5),
        transform: [{ translateY: (1 - arrival.value) * 14 }, { scale: 0.7 + arrival.value * 0.3 }]
    }))
    return (
        <Animated.View style={[styles.message, raisedStyle, { backgroundColor: colors.card }, style, animated]}>
            <IconTile name={icon} tone={tone} size={28}/>
            <Text variant="caption" maxFontSizeMultiplier={1.1} style={styles.messageText}>{text}</Text>
        </Animated.View>
    )
}

const styles = StyleSheet.create({
    area: { alignItems: 'center', justifyContent: 'center' },
    circle: { alignItems: 'center', justifyContent: 'center' },
    bell: { transformOrigin: 'top' },
    message: { position: 'absolute', flexDirection: 'row', alignItems: 'center', gap: 8, padding: 7, paddingRight: 13, borderRadius: 16 },
    messageText: { fontWeight: '700' },
    top: { top: 0, right: 0 },
    bottom: { bottom: 0, left: 0 }
})
