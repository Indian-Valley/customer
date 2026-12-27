import SecretTaps from '@/src/components/fun/SecretTaps'
import TabBarButton from '@/src/components/ui/TabBar/TabBarButton'
import { spaceBelow, useWindowLayout } from '@/src/contexts/LayoutContext'
import { useTheme } from '@/src/contexts/ThemeContext'
import { rainFood } from '@/src/utils/surprises'
import { Image, StyleSheet, View } from 'react-native'

const LOGO = require('@/assets/images/logos/logo-green512.png')

const OFF_CENTRE = 12 // the clock isn't quite in the middle of its strip; this puts the tabs in line with it

/**
 * The app's tabs: along the bottom on phones, down the left on wide windows, and on a folded
 * iPhone Duo in the side strip under the clock (see LayoutContext).
 */
export default function TabBar({ state, descriptors, emitter, navigateToTab }) {

    const { colors } = useTheme()
    const { nav, navWidth, strip, insets } = useWindowLayout()

    const vertical = nav !== 'bottom'

    const buttons = state.routes.map((route, i) => {
        const { options } = descriptors[route.key]
        if (options.tabBarIcon === undefined) return null

        const isFocused = state.index === i

        const onPress = () => {
            const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true })
            if (!isFocused && !event.defaultPrevented) navigateToTab(route.key)
        }

        return <TabBarButton key={route.key}
                             label={options.title ?? route.name}
                             icon={options.tabBarIcon}
                             badge={options.tabBarBadge}
                             isFocused={isFocused}
                             vertical={vertical}
                             onPress={onPress}
                             onLongPress={() => emitter.emit({ type: 'tabLongPress', target: route.key })}/>
    })

    const surface = { backgroundColor: colors.card, borderColor: colors.hairline }

    if (!vertical) {
        return (
            <View style={[styles.bar, surface, { paddingBottom: spaceBelow(insets, 6) }]}>
                <View style={styles.barButtons}>{buttons}</View>
            </View>
        )
    }

    return (
        <View style={[
            surface,
            strip? styles.strip : styles.side,
            {
                width: navWidth,
                paddingTop: insets.top + 16,
                paddingBottom: insets.bottom + 8,
                paddingLeft: strip? (strip === 'left'? OFF_CENTRE : 0) : insets.left,
                paddingRight: strip === 'right'? OFF_CENTRE : 0
            }
        ]}>
            <View style={[styles.line, nav === 'left'? styles.lineOnRight : styles.lineOnLeft, {
                backgroundColor: colors.hairline,
                top: insets.top // clear of the date, which runs across the top of an iPad
            }]}/>
            {!strip && (
                <SecretTaps onFound={rainFood} style={styles.logo}>
                    <Image source={LOGO} style={styles.logoImage} accessibilityLabel="Indian Valley"/>
                </SecretTaps>
            )}
            {buttons}
        </View>
    )
}

const styles = StyleSheet.create({
    bar: { borderTopWidth: 1, paddingTop: 8, alignItems: 'center' },
    barButtons: { flexDirection: 'row', width: '100%', maxWidth: 560 },

    side: { gap: 8 },
    strip: { justifyContent: 'flex-end', gap: 2 }, // the clock and camera have the top of the strip
    line: { position: 'absolute', bottom: 0, width: 1 },
    lineOnRight: { right: 0 },
    lineOnLeft: { left: 0 },
    logo: { alignSelf: 'center', marginBottom: 20 },
    logoImage: { width: 52, height: 52 }
})
