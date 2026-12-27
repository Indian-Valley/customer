import Text from '@/src/components/ui/Text'
import { useTheme } from '@/src/contexts/ThemeContext'
import { Platform, Pressable, StyleSheet, Switch, View } from 'react-native'
import Animated, { interpolateColor, useAnimatedStyle, useDerivedValue, withTiming } from 'react-native-reanimated'

/** A switch with its label. Pressing anywhere on the row changes it. */
export default function Toggle({ title, subtitle, value, onValueChange, disabled = false, style }) {
    const { colors } = useTheme()
    return (
        <Pressable onPress={() => onValueChange(!value)}
                   disabled={disabled}
                   accessibilityRole="switch"
                   accessibilityLabel={title}
                   accessibilityState={{ checked: value, disabled }}
                   style={[styles.row, { opacity: disabled? 0.45 : 1 }, style]}>
            <View style={styles.words}>
                <Text variant="label">{title}</Text>
                {subtitle && <Text variant="small">{subtitle}</Text>}
            </View>
            {Platform.OS === 'ios'? (
                <Switch value={value}
                        disabled={disabled}
                        onValueChange={onValueChange}
                        style={styles.switch}
                        trackColor={{ true: colors.link, false: colors.hairline }}/>
            ) : <DrawnSwitch value={value}/>}
        </Pressable>
    )
}

/** Like an iPhone's. Android's own one can hardly be seen on a light card while it's off. */
function DrawnSwitch({ value }) {
    const { colors } = useTheme()
    const position = useDerivedValue(() => withTiming(value? 1 : 0, { duration: 160 }))
    const track = useAnimatedStyle(() => ({
        backgroundColor: interpolateColor(position.value, [0, 1], [colors.switchOff, colors.link])
    }))
    const knob = useAnimatedStyle(() => ({ transform: [{ translateX: position.value * 20 }] }))
    return (
        <Animated.View style={[styles.track, track]}>
            <Animated.View style={[styles.knob, knob]}/>
        </Animated.View>
    )
}

const styles = StyleSheet.create({
    row: { flexDirection: 'row', alignItems: 'center', gap: 16, minHeight: 44 },
    words: { flex: 1, gap: 1 },
    switch: { alignSelf: 'center' },
    track: { width: 50, height: 30, padding: 2, borderRadius: 15 },
    knob: { width: 26, height: 26, borderRadius: 13, backgroundColor: '#fff', boxShadow: '0 1px 3px rgba(0, 0, 0, 0.25)' }
})
