import Icon from '@/src/components/ui/Icon'
import { useTheme } from '@/src/contexts/ThemeContext'
import { useEffect } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated'

/**
 * In the bottom bar the selected icon grows and takes over from its label. Down the side there's
 * room for both, so the label stays and a pill fades in behind the icon.
 */
export default function TabBarButton({ label, icon, badge, isFocused, vertical, onPress, onLongPress }) {

    const { colors } = useTheme()
    const focus = useSharedValue(isFocused? 1 : 0)

    useEffect(() => {
        focus.value = withSpring(isFocused? 1 : 0, { duration: 300 })
    }, [focus, isFocused])

    const labelStyle = useAnimatedStyle(() => ({
        opacity: vertical? 1 : interpolate(focus.value, [0, 1], [1, 0])
    }))

    const iconStyle = useAnimatedStyle(() => ({
        transform: vertical? [] : [
            { translateY: interpolate(focus.value, [0, 1], [0, 10]) },
            { scale: interpolate(focus.value, [0, 1], [1, 1.5]) }
        ]
    }))

    const pillStyle = useAnimatedStyle(() => ({
        opacity: vertical? focus.value : 0,
        transform: [{ scaleX: interpolate(focus.value, [0, 1], [0.6, 1]) }]
    }))

    const color = isFocused? colors.accent : colors.text

    return (
        <Pressable onPress={onPress}
                   onLongPress={onLongPress}
                   accessibilityRole="tab"
                   accessibilityLabel={badge? `${label}, ${badge} in basket` : label}
                   accessibilityState={{ selected: isFocused }}
                   style={vertical? styles.vertical : styles.horizontal}>

            <Animated.View style={[styles.icon, iconStyle]}>
                <Animated.View style={[styles.pill, { backgroundColor: colors.accentSoft }, pillStyle]}/>
                <Icon name={icon} size={24} color={color}/>
                {badge !== undefined && (
                    <View style={[styles.badge, { backgroundColor: colors.link, borderColor: colors.card }]}>
                        <Text maxFontSizeMultiplier={1} style={styles.badgeText}>{badge}</Text>
                    </View>
                )}
            </Animated.View>

            <Animated.Text numberOfLines={1}
                           maxFontSizeMultiplier={1.2}
                           style={[styles.label, isFocused && styles.labelFocused, { color }, labelStyle]}>
                {label}
            </Animated.Text>
        </Pressable>
    )
}

const styles = StyleSheet.create({
    horizontal: { flex: 1, alignItems: 'center', gap: 4 },
    vertical: { alignItems: 'center', justifyContent: 'center', gap: 4, minHeight: 64 },
    icon: { width: 60, height: 30, alignItems: 'center', justifyContent: 'center' },
    pill: { ...StyleSheet.absoluteFill, borderRadius: 15 },
    label: { fontSize: 12, lineHeight: 16 },
    labelFocused: { fontWeight: '700' },
    badge: {
        position: 'absolute',
        top: -3,
        left: 34,
        minWidth: 19,
        height: 19,
        borderRadius: 10,
        borderWidth: 2,
        paddingHorizontal: 3,
        alignItems: 'center',
        justifyContent: 'center'
    },
    badgeText: { color: '#fff', fontSize: 10, lineHeight: 13, fontWeight: '800' }
})
