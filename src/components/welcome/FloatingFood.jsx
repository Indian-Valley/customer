import SecretTaps from '@/src/components/fun/SecretTaps'
import { info } from '@/src/constants'
import { FOOD } from '@/src/constants/food'
import { tick } from '@/src/utils/haptics'
import { rainFood } from '@/src/utils/surprises'

import { useEffect } from 'react'
import { Image, Pressable, StyleSheet, View } from 'react-native'
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withRepeat, withSpring, withTiming } from 'react-native-reanimated'

const ANGLES = [215, 165, 121, 60, 13, 324] // degrees clockwise from the right, leaving the top free
const DRIFT = 6

/** The logo, with plates of food floating around it. `room` is the width there is for them. */
export default function FloatingFood({ size, room }) {

    const reducedMotion = useReducedMotion()
    const arrival = useSharedValue(0)
    const clock = useSharedValue(0) // goes round once every few seconds

    useEffect(() => {
        arrival.value = withDelay(150, withSpring(1, { duration: 700, dampingRatio: 0.55 }))
        if (!reducedMotion) clock.value = withRepeat(withTiming(1, { duration: 6000, easing: Easing.linear }), -1)
    }, [reducedMotion])

    const logo = useAnimatedStyle(() => ({
        opacity: Math.min(1, arrival.value * 2),
        transform: [
            { translateY: Math.sin(clock.value * 2 * Math.PI) * 3 },
            { scale: 0.4 + arrival.value * 0.6 },
            { rotate: `${(1 - arrival.value) * -35}deg` }
        ]
    }))

    const plate = Math.round(size * 0.235)
    const across = Math.min(size * 0.85, room / 2 - plate * 0.72), down = size * 0.62

    return (
        <View style={{ width: size, height: size }}>
            {FOOD.map((food, i) => (
                <Plate key={i}
                       food={food}
                       size={plate}
                       x={size / 2 + Math.cos(ANGLES[i] * Math.PI / 180) * across - plate / 2}
                       y={size / 2 + Math.sin(ANGLES[i] * Math.PI / 180) * down - plate / 2}
                       wait={450 + i * 90}
                       phase={i / FOOD.length}
                       clock={clock}/>
            ))}
            <Animated.View style={logo}>
                <SecretTaps onFound={rainFood}>
                    <Image source={require('@/assets/images/logos/logo-green512.png')}
                           accessibilityLabel={info.title}
                           style={{ width: size, height: size }}/>
                </SecretTaps>
            </Animated.View>
        </View>
    )
}

function Plate({ food, size, x, y, wait, phase, clock }) {

    const arrival = useSharedValue(0)
    const spin = useSharedValue(0)

    useEffect(() => { arrival.value = withDelay(wait, withSpring(1, { duration: 550, dampingRatio: 0.45 })) }, [])

    const style = useAnimatedStyle(() => {
        const turn = (clock.value + phase) * 2 * Math.PI
        return {
            opacity: Math.min(1, arrival.value * 2),
            transform: [
                { translateX: Math.cos(turn) * DRIFT * 0.6 },
                { translateY: Math.sin(turn) * DRIFT },
                { scale: arrival.value },
                { rotate: `${spin.value + Math.sin(turn) * 7}deg` }
            ]
        }
    })

    const poke = () => {
        tick()
        spin.value = withSpring(Math.round(spin.value / 360) * 360 + 360, { duration: 900, dampingRatio: 0.6 })
    }

    return (
        <Animated.View style={[styles.plate, { left: x, top: y }, style]}>
            <Pressable accessible={false} onPress={poke} style={[styles.dish, { width: size, height: size, borderRadius: size / 2 }]}>
                <Image source={food} style={{ width: size * 0.66, height: size * 0.66 }}/>
            </Pressable>
        </Animated.View>
    )
}

const styles = StyleSheet.create({
    plate: { position: 'absolute' },
    // White in both themes, as the drawings have dark outlines.
    dish: { alignItems: 'center', justifyContent: 'center', backgroundColor: '#FAFBF7', boxShadow: '0 4px 14px rgba(0, 0, 0, 0.28)' }
})
