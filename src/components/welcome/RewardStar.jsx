import Icon from '@/src/components/ui/Icon'
import Text from '@/src/components/ui/Text'
import { useTheme } from '@/src/contexts/ThemeContext'
import { bump } from '@/src/utils/haptics'

import { useEffect, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, { Easing, useAnimatedProps, useAnimatedReaction, useAnimatedStyle, useSharedValue, withDelay, withSpring, withTiming } from 'react-native-reanimated'
import Svg, { Circle } from 'react-native-svg'
import { scheduleOnRN } from 'react-native-worklets'

const REWARD = 500 // points, for £5 off
const RING = 8
const SPARKS = 10

const AnimatedCircle = Animated.createAnimatedComponent(Circle)

/** Points adding up to a reward, each time the page is opened. */
export default function RewardStar({ active, size }) {

    const { colors, raisedStyle } = useTheme()
    const points = useSharedValue(0)
    const ticket = useSharedValue(0)
    const burst = useSharedValue(0)
    const [shown, setShown] = useState(0)

    useEffect(() => {
        if (active) {
            points.value = withDelay(400, withTiming(REWARD, { duration: 1500, easing: Easing.inOut(Easing.quad) }))
        } else {
            points.value = ticket.value = burst.value = 0
        }
    }, [active])

    // In tens, as that's how they're earned.
    useAnimatedReaction(() => Math.floor(points.value / 10) * 10, (now, before) => {
        if (now !== before) scheduleOnRN(setShown, now)
    })

    useEffect(() => {
        if (!active || shown !== REWARD) return
        bump()
        ticket.value = withSpring(1, { duration: 600, dampingRatio: 0.4 })
        burst.value = withTiming(1, { duration: 800, easing: Easing.out(Easing.cubic) })
    }, [active, shown])

    const radius = (size - RING) / 2, around = 2 * Math.PI * radius
    const ring = useAnimatedProps(() => ({ strokeDashoffset: around * (1 - points.value / REWARD) }))

    const ticketStyle = useAnimatedStyle(() => ({
        opacity: Math.min(1, ticket.value * 2),
        transform: [{ scale: ticket.value }, { rotate: `${-26 + ticket.value * 18}deg` }]
    }))

    return (
        <View style={{ width: size, height: size }}>
            {Array.from({ length: SPARKS }, (_, i) => <Spark key={i} angle={i / SPARKS * 2 * Math.PI} from={size / 2} burst={burst}/>)}

            <View style={[styles.circle, raisedStyle, { width: size, height: size, borderRadius: size / 2, backgroundColor: colors.card }]}>
                <Svg width={size} height={size} style={styles.ring}>
                    <Circle cx={size / 2} cy={size / 2} r={radius} strokeWidth={RING} stroke={colors.goldSoft} fill="none"/>
                    <AnimatedCircle cx={size / 2} cy={size / 2} r={radius}
                                    strokeWidth={RING}
                                    strokeLinecap="round"
                                    strokeDasharray={[around, around]}
                                    stroke={colors.star}
                                    fill="none"
                                    animatedProps={ring}/>
                </Svg>
                <Icon name="star" size={size * 0.38} color={colors.star}/>
                <Text variant="title" maxFontSizeMultiplier={1} style={styles.points}>{shown}</Text>
                <Text variant="caption" maxFontSizeMultiplier={1}>points</Text>
            </View>

            <Animated.View style={[styles.ticket, raisedStyle, { backgroundColor: colors.star }, ticketStyle]}>
                <Text variant="heading" maxFontSizeMultiplier={1} style={styles.ticketText}>£5 off</Text>
            </Animated.View>
        </View>
    )
}

function Spark({ angle, from, burst }) {
    const { colors } = useTheme()
    const style = useAnimatedStyle(() => {
        const away = from * (0.7 + burst.value * 0.75)
        return {
            opacity: burst.value === 0? 0 : 1 - burst.value,
            transform: [
                { translateX: Math.cos(angle) * away },
                { translateY: Math.sin(angle) * away },
                { scale: 0.5 + burst.value * 0.7 }
            ]
        }
    })
    return <Animated.View style={[styles.spark, { left: from - 9, top: from - 9 }, style]}><Icon name="star-four-points" size={18} color={colors.star}/></Animated.View>
}

const styles = StyleSheet.create({
    circle: { alignItems: 'center', justifyContent: 'center' },
    ring: { position: 'absolute', transform: [{ rotate: '-90deg' }] },
    points: { fontVariant: ['tabular-nums'], lineHeight: 26 },
    ticket: { position: 'absolute', right: -34, bottom: 2, paddingHorizontal: 14, paddingVertical: 7, borderRadius: 12 },
    ticketText: { color: '#3A2A05' },
    spark: { position: 'absolute' }
})
