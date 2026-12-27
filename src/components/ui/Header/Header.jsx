import SecretTaps from '@/src/components/fun/SecretTaps'
import { IconButton } from '@/src/components/ui/Button'
import Text from '@/src/components/ui/Text'
import { useLayout } from '@/src/contexts/LayoutContext'
import { useTheme } from '@/src/contexts/ThemeContext'
import { rainFood } from '@/src/utils/surprises'
import { useRouter } from 'expo-router'
import { Image, StyleSheet, View } from 'react-native'

const LOGO = require('@/assets/images/logos/logo-wide.png')
const LOGO_DARK = require('@/assets/images/logos/logo-wide-dark.png')

/**
 * The bar across the top of every screen. Phones centre the title; wider screens put it on the
 * left, larger, where the content starts. `logo` shows the restaurant's logo instead of a title,
 * and `below` adds something underneath, or instead if there's no title (the menu's search box).
 */
export default function Header({ title, logo = false, hasBack = false, backPress, right, below }) {

    const router = useRouter()
    const { colors, dark } = useTheme()
    const { insets, compact, gutter } = useLayout()

    const goBack = () => {
        if (router.canGoBack()) {
            router.back()
        } else {
            if (router.canDismiss()) router.dismissAll()
            router.replace('/home')
        }
    }

    const back = hasBack && <IconButton name="chevron-left" label="Back" onPress={backPress ?? goBack}/>

    const heading = logo? (
        <SecretTaps onFound={rainFood}>
            <Image source={dark? LOGO_DARK : LOGO}
                   resizeMode="contain"
                   accessibilityLabel="Indian Valley"
                   style={compact? styles.logo : styles.logoWide}/>
        </SecretTaps>
    ) : (
        <Text variant={compact? 'heading' : 'title'}
              numberOfLines={1}
              maxFontSizeMultiplier={1.2}
              accessibilityRole="header"
              center={compact}
              style={styles.title}>
            {title}
        </Text>
    )

    return (
        <View style={[styles.header, {
            backgroundColor: colors.card,
            borderBottomColor: colors.hairline,
            paddingTop: insets.top,
            paddingLeft: insets.left + (compact? 12 : gutter),
            paddingRight: insets.right + (compact? 12 : gutter)
        }]}>
            {(title || logo) && (
                <View style={[styles.row, !compact && styles.rowWide]}>
                    {(compact || back) && <View style={compact && styles.side}>{back}</View>}
                    <View style={compact? styles.middle : styles.fill}>{heading}</View>
                    {(compact || right) && <View style={compact && [styles.side, styles.end]}>{right}</View>}
                </View>
            )}
            {below}
        </View>
    )
}

const styles = StyleSheet.create({
    header: { borderBottomWidth: 1 },
    row: { flexDirection: 'row', alignItems: 'center', minHeight: 56 },
    rowWide: { minHeight: 72, gap: 16 },
    side: { width: 44 },
    end: { alignItems: 'flex-end' },
    middle: { flex: 1, alignItems: 'center', paddingHorizontal: 8 },
    fill: { flex: 1 },
    title: { alignSelf: 'stretch' },
    logo: { width: 190, height: 29 },
    logoWide: { width: 240, height: 36 }
})
