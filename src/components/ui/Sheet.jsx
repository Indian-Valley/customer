import AboveKeyboard from '@/src/components/ui/AboveKeyboard'
import { IconButton } from '@/src/components/ui/Button'
import Text from '@/src/components/ui/Text'
import { PanelArea, spaceBelow, useWindowLayout } from '@/src/contexts/LayoutContext'
import { useTheme } from '@/src/contexts/ThemeContext'
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native'
import Animated, { FadeInDown, SlideInDown } from 'react-native-reanimated'

// Without this, iOS turns a pop-up back to portrait when an iPad is held sideways.
const ORIENTATIONS = ['portrait', 'portrait-upside-down', 'landscape-left', 'landscape-right']

// iOS scrolls to the text box being typed in, and this stops it sitting right on top of the keyboard.
const KEYBOARD_GAP = { bottom: 20 }

const ClearOfKeyboard = Platform.OS === 'ios'? KeyboardAvoidingView : AboveKeyboard

/** A pop-up panel: slides up from the bottom on phones, and is a centred window on wider screens. */
export default function Sheet({ title, visible, onClose, maxWidth = 560, children }) {

    const { colors, raisedStyle } = useTheme()
    const { width, height, insets, compact } = useWindowLayout()

    const available = width - insets.left - insets.right
    const panelWidth = compact? available : Math.min(maxWidth, available - 48)

    // Nothing should reach the clock, even when the keyboard pushes the panel up.
    const clearTop = insets.top + (compact? 28 : 12)

    return (
        <Modal visible={visible}
               transparent
               animationType="fade"
               statusBarTranslucent
               navigationBarTranslucent
               supportedOrientations={ORIENTATIONS}
               onRequestClose={onClose}>
            <ClearOfKeyboard behavior="padding" style={styles.fill}>
                <Pressable style={[StyleSheet.absoluteFill, styles.backdrop]}
                           accessibilityLabel={`Close ${title}`}
                           onPress={onClose}/>

                <View pointerEvents="box-none" style={[styles.fill, compact? styles.atBottom : styles.centred, {
                    paddingTop: clearTop,
                    paddingBottom: compact? 0 : clearTop,
                    paddingLeft: insets.left,
                    paddingRight: insets.right
                }]}>
                    <Animated.View entering={compact? SlideInDown.duration(280) : FadeInDown.duration(220)}
                                   accessibilityViewIsModal
                                   style={[styles.panel, compact? styles.sheet : styles.dialog, raisedStyle, {
                                       backgroundColor: colors.card,
                                       width: panelWidth,
                                       maxHeight: compact? undefined : height * 0.84
                                   }]}>
                        <View style={[styles.header, { borderBottomColor: colors.hairline }]}>
                            <Text variant="title" numberOfLines={1} accessibilityRole="header" style={styles.title}>{title}</Text>
                            <IconButton name="close" label="Close" tone="plain" size={36} onPress={onClose}/>
                        </View>
                        <PanelArea width={panelWidth}>
                            <ScrollView keyboardShouldPersistTaps="handled"
                                        showsVerticalScrollIndicator={false}
                                        contentInset={KEYBOARD_GAP}
                                        contentContainerStyle={[styles.content, {
                                            paddingBottom: compact? spaceBelow(insets, 12) + 4 : 24
                                        }]}>
                                {children}
                            </ScrollView>
                        </PanelArea>
                    </Animated.View>
                </View>
            </ClearOfKeyboard>
        </Modal>
    )
}

const styles = StyleSheet.create({
    fill: { flex: 1 },
    atBottom: { justifyContent: 'flex-end', alignItems: 'center' },
    centred: { justifyContent: 'center', alignItems: 'center' },
    backdrop: { backgroundColor: 'rgba(8, 14, 8, 0.6)' },
    panel: { overflow: 'hidden', flexShrink: 1 },
    sheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28 },
    dialog: { borderRadius: 28 },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingLeft: 20,
        paddingRight: 16,
        paddingVertical: 14,
        borderBottomWidth: 1
    },
    title: { flex: 1 },
    content: { padding: 16, gap: 16 }
})
