import Button from '@/src/components/ui/Button'
import { IconTile } from '@/src/components/ui/Icon'
import Text from '@/src/components/ui/Text'
import { spaceBelow, useWindowLayout } from '@/src/contexts/LayoutContext'
import { useTheme } from '@/src/contexts/ThemeContext'
import { closeDialog, useDialog } from '@/src/utils/dialog'

import { useEffect, useRef } from 'react'
import { AccessibilityInfo, Keyboard, Modal, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native'
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import { FullWindowOverlay } from 'react-native-screens'
import { scheduleOnRN } from 'react-native-worklets'

const WIDTH = 400 // where it's a window in the middle of the screen

/** Shows what showDialog() was given. There's one of these for the whole app, in the root layout. */
export default function Dialogs() {
    const { key, ...dialog } = useDialog() ?? {}
    return key && <Dialog key={key} {...dialog}/>
}

function Dialog({ icon, tone, title, text, actions = [{ title: 'OK' }], needed = false }) {

    const { colors, raisedStyle } = useTheme()
    const { width, insets, compact } = useWindowLayout()

    const heading = useRef(null)
    const closing = useRef(false)
    const shown = useSharedValue(0)

    useEffect(() => {
        Keyboard.dismiss()
        shown.value = withTiming(1, { duration: 280, easing: Easing.out(Easing.cubic) })
        const timer = setTimeout(() => AccessibilityInfo.sendAccessibilityEvent(heading.current, 'focus'), 350)
        return () => clearTimeout(timer)
    }, [])

    const close = onPress => {
        if (closing.current) return
        closing.current = true
        shown.value = withTiming(0, { duration: 170 }, () => scheduleOnRN(closeDialog))
        onPress?.()
    }

    const dismiss = () => { if (!needed) close() }

    const backdrop = useAnimatedStyle(() => ({ opacity: shown.value }))
    const panel = useAnimatedStyle(() => ({
        opacity: Math.min(1, shown.value * 1.6),
        transform: [{ translateY: (1 - shown.value) * (compact? 90 : 24) }]
    }))

    const available = width - insets.left - insets.right

    return (
        <OnTop onBack={dismiss}>
            <Animated.View style={[StyleSheet.absoluteFill, styles.backdrop, backdrop]}>
                {!needed && <Pressable style={styles.fill} accessibilityLabel={`Close ${title}`} onPress={dismiss}/>}
            </Animated.View>

            <View pointerEvents="box-none" style={[styles.fill, compact? styles.atBottom : styles.centred, {
                paddingTop: insets.top + 28,
                paddingBottom: compact? 0 : insets.bottom + 28,
                paddingLeft: insets.left,
                paddingRight: insets.right
            }]}>
                <Animated.View accessibilityViewIsModal
                               onAccessibilityEscape={dismiss}
                               style={[styles.panel, compact? styles.sheet : styles.window, raisedStyle, {
                                   backgroundColor: colors.card,
                                   width: compact? available : Math.min(WIDTH, available - 48)
                               }, panel]}>
                    <ScrollView bounces={false}
                                showsVerticalScrollIndicator={false}
                                contentContainerStyle={[styles.content, { paddingBottom: compact? spaceBelow(insets, 16) + 4 : 28 }]}>
                        {icon && <IconTile name={icon} tone={tone} size={60}/>}
                        <View style={styles.words}>
                            <Text ref={heading} variant="title" center accessibilityRole="header">{title}</Text>
                            {text && <Text tone="muted" center>{text}</Text>}
                        </View>
                        <View style={styles.actions}>
                            {actions.map(({ title, variant, onPress }) => (
                                <Button key={title} title={title} variant={variant} onPress={() => close(onPress)}/>
                            ))}
                        </View>
                    </ScrollView>
                </Animated.View>
            </View>
        </OnTop>
    )
}

/** Above everything else, even an open Sheet. That's a Modal, and iOS can't open a second one over it. */
function OnTop({ onBack, children }) {
    return Platform.OS === 'ios'? (
        <FullWindowOverlay unstable_accessibilityContainerViewIsModal>{children}</FullWindowOverlay>
    ) : (
        <Modal transparent statusBarTranslucent navigationBarTranslucent onRequestClose={onBack}>{children}</Modal>
    )
}

const styles = StyleSheet.create({
    fill: { flex: 1 },
    backdrop: { backgroundColor: 'rgba(8, 14, 8, 0.6)' },
    atBottom: { justifyContent: 'flex-end', alignItems: 'center' },
    centred: { justifyContent: 'center', alignItems: 'center' },
    panel: { overflow: 'hidden', flexShrink: 1 },
    sheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28 },
    window: { borderRadius: 28 },
    content: { alignItems: 'center', gap: 18, paddingTop: 28, paddingHorizontal: 24 },
    words: { gap: 6, maxWidth: 340 },
    actions: { alignSelf: 'stretch', gap: 10, marginTop: 4 }
})
