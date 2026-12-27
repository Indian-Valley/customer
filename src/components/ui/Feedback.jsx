import Button from '@/src/components/ui/Button'
import { IconTile } from '@/src/components/ui/Icon'
import Text from '@/src/components/ui/Text'
import { useTheme } from '@/src/contexts/ThemeContext'
import { ActivityIndicator, StyleSheet, View } from 'react-native'

/** What to show when there's nothing to list. `action`: { title, onPress, icon }. */
export function Empty({ icon, title, text, action, style }) {
    return (
        <View style={[styles.block, style]}>
            <IconTile name={icon} size={64}/>
            <View style={styles.words}>
                <Text variant="heading" center>{title}</Text>
                {text && <Text tone="muted" center>{text}</Text>}
            </View>
            {action && <Button small {...action}/>}
        </View>
    )
}

export function Loading({ text, style }) {
    const { colors } = useTheme()
    return (
        <View style={[styles.block, style]} accessibilityRole="progressbar" accessibilityLabel={text ?? 'Loading'}>
            <ActivityIndicator size="large" color={colors.accent}/>
            {text && <Text variant="small">{text}</Text>}
        </View>
    )
}

/** A coloured strip for something the customer should know. */
export function Notice({ icon = 'information-outline', tone = 'gold', title, children }) {
    const { colors } = useTheme()
    const background = { gold: colors.goldSoft, accent: colors.accentSoft, danger: colors.dangerSoft }[tone]
    return (
        <View style={[styles.notice, { backgroundColor: background }]}>
            <IconTile name={icon} tone={tone} size={36}/>
            <View style={styles.noticeText}>
                {title && <Text variant="label">{title}</Text>}
                <Text variant="small">{children}</Text>
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    block: { alignItems: 'center', justifyContent: 'center', gap: 16, paddingVertical: 36, paddingHorizontal: 24 },
    words: { gap: 4, maxWidth: 320 },
    notice: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 16 },
    noticeText: { flex: 1, gap: 2 }
})
