import Icon from '@/src/components/ui/Icon'
import { useTheme } from '@/src/contexts/ThemeContext'
import { LinearGradient } from 'expo-linear-gradient'
import { StyleSheet, View } from 'react-native'
import Animated, { useAnimatedStyle, useDerivedValue, withSpring } from 'react-native-reanimated'

const STARS = [[0.2, 0.26], [0.33, 0.12], [0.72, 0.17], [0.84, 0.36], [0.14, 0.5], [0.6, 0.08]] // across, down

/** The sky over the valley. The sun and the moon take turns, whichever goes with the theme. */
export default function Sky({ size }) {

    const { dark, raisedStyle } = useTheme()
    const night = useDerivedValue(() => withSpring(dark? 1 : 0, { duration: 700, dampingRatio: 0.8 }))

    const nightSky = useAnimatedStyle(() => ({ opacity: Math.min(1, Math.max(0, night.value)) }))
    const wheel = useAnimatedStyle(() => ({ transform: [{ rotate: `${night.value * 180}deg` }] }))

    const light = size * 0.36 // the sun or the moon

    return (
        <View style={[styles.frame, raisedStyle, { width: size, height: size, borderRadius: size / 2 }]}>
            <View style={[styles.sky, { borderRadius: size / 2 }]}>
                <LinearGradient colors={['#4FB3EA', '#CDEBFA']} style={StyleSheet.absoluteFill}/>
                <Animated.View style={[StyleSheet.absoluteFill, nightSky]}>
                    <LinearGradient colors={['#0E1536', '#43347A']} style={StyleSheet.absoluteFill}/>
                    {STARS.map(([x, y], i) => <View key={i} style={[styles.star, { left: x * size, top: y * size }]}/>)}
                </Animated.View>

                {/* Turns around a point down in the valley, with the sun at one end and the moon at the other. */}
                <Animated.View style={[styles.wheel, { width: size, height: size * 1.5, top: size * 0.15 }, wheel]}>
                    <Icon name="white-balance-sunny" size={light} color="#FFC93C"/>
                    <Icon name="moon-waning-crescent" size={light} color="#F4EFD8" style={styles.moon}/>
                </Animated.View>

                <View style={[styles.hill, { width: size * 1.1, height: size * 1.1, borderRadius: size, left: -size * 0.45, top: size * 0.68, backgroundColor: '#1D7A4B' }]}/>
                <View style={[styles.hill, { width: size * 1.2, height: size * 1.2, borderRadius: size, left: size * 0.32, top: size * 0.74, backgroundColor: '#2B4D17' }]}/>
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    frame: { borderWidth: 5, borderColor: '#FAFBF7', backgroundColor: '#FAFBF7' },
    sky: { flex: 1, overflow: 'hidden' },
    star: { position: 'absolute', width: 3, height: 3, borderRadius: 2, backgroundColor: '#fff' },
    wheel: { position: 'absolute', left: -5, alignItems: 'center', justifyContent: 'space-between' },
    moon: { transform: [{ rotate: '180deg' }] },
    hill: { position: 'absolute' }
})
