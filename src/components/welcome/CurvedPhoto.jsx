import { LinearGradient } from 'expo-linear-gradient'
import { useEffect } from 'react'
import { Image, StyleSheet, View } from 'react-native'
import Animated, { Easing, FadeIn, interpolate, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated'

const SPARE = 0.2 // how much wider the photo is than what's seen of it, so it can slide along

/**
 * Fills the top of the page, ending in the bottom of a circle twice its width. The photo moves a
 * little behind the pages, and `lift` moves the whole thing up: { stops, amounts } by scroll position.
 */
export default function CurvedPhoto({ left, width, height, scrolled, lift }) {

    const reducedMotion = useReducedMotion()
    const zoom = useSharedValue(1)

    useEffect(() => {
        if (reducedMotion) return
        zoom.value = withRepeat(withTiming(1.07, { duration: 14_000, easing: Easing.inOut(Easing.quad) }), -1, true)
    }, [reducedMotion])

    const { stops, amounts } = lift
    const lifted = useAnimatedStyle(() => ({
        transform: [{ translateY: interpolate(scrolled.value, stops, amounts, 'clamp') }]
    }))
    const photo = useAnimatedStyle(() => ({
        transform: [
            { translateX: reducedMotion? 0 : interpolate(scrolled.value, [0, stops.at(-1)], [0, -width * SPARE], 'clamp') },
            { scale: zoom.value }
        ]
    }))

    return (
        <Animated.View entering={FadeIn.duration(500)} style={[styles.photo, { left, width, height }]}>
            <Animated.View style={[StyleSheet.absoluteFill, lifted]}>
                <View style={[styles.circle, { width: width * 2, height: width * 2, borderRadius: width, left: -width / 2 }]}>
                    <View style={[styles.circlePart, { width, height, left: width / 2 }]}>
                        <Animated.View style={[{ width: width * (1 + SPARE), height }, photo]}>
                            <Image source={require('@/assets/images/menu-banner.jpg')} resizeMode="cover" style={styles.image}/>
                        </Animated.View>
                        <LinearGradient colors={['rgba(18, 30, 12, 0.76)', 'rgba(18, 30, 12, 0.34)']} style={StyleSheet.absoluteFill}/>
                    </View>
                </View>
            </Animated.View>
        </Animated.View>
    )
}

/**
 * As the pages move sideways, lifts its children by as much as the photo's edge rises there, so
 * they follow the curve. `radius` is the curve's, and `page` the number of the page they're on.
 */
export function AlongCurve({ radius, scrolled, lift, page, children }) {

    const reducedMotion = useReducedMotion()
    const { stops, amounts } = lift

    const style = useAnimatedStyle(() => {
        const across = reducedMotion? 0 : Math.min(Math.abs(scrolled.value - stops[page]), radius)
        const curve = Math.sqrt(radius ** 2 - across ** 2) - radius
        // The photo is moving up or down underneath as well, on the way to a page with a different height.
        const lifted = interpolate(scrolled.value, stops, amounts, 'clamp') - amounts[page]
        return { transform: [{ translateY: curve + lifted }] }
    })

    return <Animated.View style={style}>{children}</Animated.View>
}

const styles = StyleSheet.create({
    photo: { position: 'absolute', top: 0 },
    circle: { position: 'absolute', bottom: 0, overflow: 'hidden' },
    circlePart: { position: 'absolute', bottom: 0, overflow: 'hidden' },
    image: { width: '100%', height: '100%' }
})
