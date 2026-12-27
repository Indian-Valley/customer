import Icon, { IconTile } from '@/src/components/ui/Icon'
import Text from '@/src/components/ui/Text'
import { useTheme } from '@/src/contexts/ThemeContext'

import { useEffect, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, { Easing, FadeInDown, FadeOutUp, useAnimatedStyle, useDerivedValue, useReducedMotion, useSharedValue, withSpring, withTiming } from 'react-native-reanimated'

const RIDE = 2600 // ms

const STEPS = [
    { icon: 'chef-hat', tone: 'gold', title: 'Being prepared', text: 'The chef is on it', time: 2300 },
    { icon: 'moped', tone: 'accent', title: 'On its way to you', text: 'Not long now', time: RIDE + 200 },
    { icon: 'home-heart', tone: 'accent', title: 'It\'s here!', text: 'Enjoy your meal', time: 2500 }
]

const MOPED = 34, GAP = 6 // between the moped and the shop or house, when it's there

/** A pretend order that gets cooked, driven over and delivered, again and again while it's being looked at. */
export default function LiveOrder({ active, width }) {

    const { colors, raisedStyle } = useTheme()
    const reducedMotion = useReducedMotion()
    const [step, setStep] = useState(0)
    const ride = useSharedValue(0)

    useEffect(() => {
        if (!active || reducedMotion) {
            setStep(reducedMotion? 1 : 0)
            return
        }
        const timer = setTimeout(() => setStep((step + 1) % STEPS.length), STEPS[step].time)
        return () => clearTimeout(timer)
    }, [active, step, reducedMotion])

    useEffect(() => {
        if (reducedMotion) ride.value = 0.5
        else if (step === 0) ride.value = withTiming(0, { duration: 400 })
        else if (step === 1) ride.value = withTiming(1, { duration: RIDE, easing: Easing.inOut(Easing.quad) })
    }, [step, reducedMotion])

    const road = width - 36 - 2 * 40 // between the shop and the house
    const distance = road - MOPED - 2 * GAP

    const moped = useAnimatedStyle(() => ({
        transform: [
            { translateX: GAP + ride.value * distance },
            { translateY: -Math.abs(Math.sin(ride.value * Math.PI * 7)) * 3 }
        ]
    }))
    const driven = useAnimatedStyle(() => ({ width: GAP + ride.value * distance + MOPED / 2 }))

    const { icon, tone, title, text } = STEPS[step]

    return (
        <View style={[styles.card, raisedStyle, { width, backgroundColor: colors.card }]}>
            <Animated.View key={step} entering={FadeInDown.duration(260)} exiting={FadeOutUp.duration(200)} style={styles.status}>
                <IconTile name={icon} tone={tone} size={46}/>
                <View style={styles.words}>
                    <Text variant="heading" numberOfLines={1}>{title}</Text>
                    <Text variant="small" numberOfLines={1}>{text}</Text>
                </View>
            </Animated.View>

            <View style={styles.map}>
                <Place icon="storefront" lit={step === 0}/>
                <View style={[styles.road, { width: road }]}>
                    <View style={[styles.line, { backgroundColor: colors.hairline }]}/>
                    <Animated.View style={[styles.line, styles.driven, { backgroundColor: colors.accent }, driven]}/>
                    <Animated.View style={[styles.moped, moped]}><Icon name="moped" size={MOPED} color={colors.accent}/></Animated.View>
                </View>
                <Place icon="home" lit={step === 2}/>
            </View>
        </View>
    )
}

/** The shop or the house. The one where the order is stands out. */
function Place({ icon, lit }) {
    const { colors } = useTheme()
    const size = useDerivedValue(() => withSpring(lit? 1.14 : 1, { duration: 500, dampingRatio: 0.45 }))
    const style = useAnimatedStyle(() => ({ transform: [{ scale: size.value }] }))
    return (
        <Animated.View style={[styles.place, { backgroundColor: lit? colors.accent : colors.field }, style]}>
            <Icon name={icon} size={22} color={lit? colors.card : colors.muted}/>
        </Animated.View>
    )
}

const styles = StyleSheet.create({
    card: { gap: 20, padding: 18, borderRadius: 26 },
    status: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    words: { flex: 1 },
    map: { flexDirection: 'row', alignItems: 'center' },
    place: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
    road: { height: 40, justifyContent: 'flex-end' },
    line: { position: 'absolute', left: 4, right: 4, bottom: 5, height: 4, borderRadius: 2 },
    driven: { right: undefined },
    moped: { position: 'absolute', left: 0, bottom: 7, width: MOPED, height: MOPED }
})
