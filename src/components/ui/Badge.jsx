import Icon from '@/src/components/ui/Icon'
import { useTheme } from '@/src/contexts/ThemeContext'
import { useEffect } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated'

/** A big round icon for pages about one thing. `busy` makes it pulse. */
export default function Badge({ icon, tone = 'accent', busy = false, size = 128 }) {

    const { colors } = useTheme()
    const reducedMotion = useReducedMotion()
    const pulse = useSharedValue(0)

    useEffect(() => {
        if (busy && !reducedMotion) pulse.value = withRepeat(withTiming(1, { duration: 1400 }), -1)
    }, [busy, reducedMotion])

    const ring = useAnimatedStyle(() => ({
        opacity: busy? 1 - pulse.value : 0,
        transform: [{ scale: 1 + pulse.value * 0.45 }]
    }))

    const [color, background] = {
        accent: [colors.accent, colors.accentSoft],
        danger: [colors.dangerText, colors.dangerSoft],
        onFill: ['#FFFFFF', 'rgba(255, 255, 255, 0.18)']
    }[tone]

    const circle = { width: size, height: size, borderRadius: size / 2, backgroundColor: background }

    return (
        <View style={[styles.badge, circle]}>
            <Animated.View style={[styles.ring, circle, ring]}/>
            <Icon name={icon} size={size * 0.5} color={color}/>
        </View>
    )
}

const styles = StyleSheet.create({
    badge: { alignItems: 'center', justifyContent: 'center' },
    ring: { position: 'absolute' }
})
