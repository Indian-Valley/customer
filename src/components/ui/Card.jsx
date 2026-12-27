import { IconTile } from '@/src/components/ui/Icon'
import Text from '@/src/components/ui/Text'
import { useTheme } from '@/src/contexts/ThemeContext'
import { StyleSheet, View } from 'react-native'

/** A rounded surface. Pass `icon` and `title` for a heading row; `right` goes at its far end. */
export default function Card({ icon, tone, title, subtitle, right, padded = true, style, children }) {
    const { cardStyle } = useTheme()

    return (
        <View style={[cardStyle, style]}>
            {title && (
                <View style={styles.header}>
                    {icon && <IconTile name={icon} tone={tone}/>}
                    <View style={styles.titles}>
                        <Text variant="heading" accessibilityRole="header">{title}</Text>
                        {subtitle && <Text variant="small">{subtitle}</Text>}
                    </View>
                    {right}
                </View>
            )}
            {children && <View style={padded && (title? styles.bodyUnderHeader : styles.body)}>{children}</View>}
        </View>
    )
}

/** A thin line between rows. */
export function Hairline({ inset = 16, style }) {
    const { colors } = useTheme()
    return <View style={[{ height: 1, marginHorizontal: inset, backgroundColor: colors.hairline }, style]}/>
}

const styles = StyleSheet.create({
    header: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16 },
    titles: { flex: 1, gap: 1 },
    body: { padding: 16 },
    bodyUnderHeader: { paddingHorizontal: 16, paddingBottom: 16 }
})
