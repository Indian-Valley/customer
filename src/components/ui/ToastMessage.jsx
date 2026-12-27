import { IconTile } from '@/src/components/ui/Icon'
import Text from '@/src/components/ui/Text'
import { useWindowLayout } from '@/src/contexts/LayoutContext'
import { useTheme } from '@/src/contexts/ThemeContext'
import { StyleSheet, View } from 'react-native'

/** The message that drops in from the top. Toast.show({ props: { icon } }) picks its icon. */
export default function ToastMessage({ type, text1, text2, props }) {

    const { colors, raisedStyle } = useTheme()
    const { insets, contentWidth } = useWindowLayout()
    const failed = type === 'error'

    return (
        <View accessibilityRole="alert"
              style={[styles.toast, raisedStyle, {
                  width: Math.min(contentWidth - 32, 460),
                  // Centred between the safe areas: an iPhone Duo has its clock down one side.
                  marginLeft: insets.left,
                  marginRight: insets.right,
                  backgroundColor: colors.toastBg,
                  borderColor: failed? colors.dangerText : colors.toastBorder
              }]}>
            <IconTile name={props?.icon ?? (failed? 'alert-circle-outline' : 'check')} tone={failed? 'danger' : 'accent'}/>
            <View style={styles.words}>
                <Text variant="heading">{text1}</Text>
                {text2 && <Text variant="small">{text2}</Text>}
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    toast: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 20, borderWidth: 1 },
    words: { flex: 1, gap: 2 }
})
