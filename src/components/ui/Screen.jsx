import AboveKeyboard from '@/src/components/ui/AboveKeyboard'
import Header from '@/src/components/ui/Header/Header'
import { useLayout, useWindowLayout } from '@/src/contexts/LayoutContext'
import { useTheme } from '@/src/contexts/ThemeContext'
import { Platform, ScrollView, StyleSheet, View } from 'react-native'

/**
 * A standard page: a header, then scrolling content in a column that stops at `maxWidth` instead
 * of stretching. `footer` stays at the bottom while the page scrolls. The other header props
 * (title, hasBack, right...) are passed on to it.
 */
export default function Screen({ maxWidth = 640, footer, scroll = {}, contentStyle, children, ...header }) {

    const { backgroundStyle } = useTheme()

    return (
        <View style={[styles.fill, backgroundStyle]}>
            <Header {...header}/>
            <PageScroll maxWidth={maxWidth} contentStyle={contentStyle} {...scroll}>{children}</PageScroll>
            {footer}
        </View>
    )
}

/**
 * The scrolling part on its own. Taps on buttons work while the keyboard is open. `centred` puts
 * content that's shorter than the page in the middle of it.
 */
export function PageScroll({ maxWidth, centred = false, contentStyle, children, ...props }) {

    const { insets, gutter } = useLayout()

    const scrollView = (
        <ScrollView style={styles.fill}
                    keyboardShouldPersistTaps="handled"
                    keyboardDismissMode="interactive"
                    automaticallyAdjustKeyboardInsets
                    showsVerticalScrollIndicator={false}
                    {...props}
                    contentContainerStyle={{
                        flexGrow: 1,
                        alignItems: 'center',
                        justifyContent: centred? 'center' : 'flex-start',
                        paddingTop: gutter,
                        paddingLeft: insets.left + gutter,
                        paddingRight: insets.right + gutter,
                        paddingBottom: insets.bottom + 32
                    }}>
            <View style={[styles.column, { maxWidth }, contentStyle]}>{children}</View>
        </ScrollView>
    )

    // iOS scrolls the box being typed in into view by itself. Android does once the page shrinks,
    // but only just, which is what the gap is for.
    return Platform.OS === 'ios'? scrollView : <AboveKeyboard gap={8} style={styles.fill}>{scrollView}</AboveKeyboard>
}

/**
 * On an iPhone Duo, the side strip with the clock in it. The tab bar fills it on most pages; a page
 * that covers the tabs puts this last, so the strip is still one plain panel from top to bottom.
 */
export function ClockStrip() {

    const { colors } = useTheme()
    const { strip, insets } = useWindowLayout()

    if (!strip) return null

    return <View pointerEvents="none" style={[styles.strip, strip === 'right'? styles.stripRight : styles.stripLeft, {
        width: insets[strip],
        backgroundColor: colors.card,
        borderColor: colors.hairline
    }]}/>
}

const styles = StyleSheet.create({
    fill: { flex: 1 },
    column: { width: '100%', gap: 16 },
    strip: { position: 'absolute', top: 0, bottom: 0 },
    stripRight: { right: 0, borderLeftWidth: 1 },
    stripLeft: { left: 0, borderRightWidth: 1 }
})
