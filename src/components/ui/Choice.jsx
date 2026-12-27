import Icon, { IconTile } from '@/src/components/ui/Icon'
import Text from '@/src/components/ui/Text'
import { useTheme } from '@/src/contexts/ThemeContext'
import { Pressable, StyleSheet, View } from 'react-native'

const radio = selected => ({ accessibilityRole: 'radio', accessibilityState: { checked: selected } })

/** One option out of a few, as a tile with an icon. Put them side by side in a row. `raised` is for outside a card. */
export function ChoiceTile({ icon, title, subtitle, selected, raised, onPress }) {
    const { colors, cardStyle } = useTheme()
    return (
        <Pressable onPress={onPress}
                   {...radio(selected)}
                   accessibilityLabel={[title, subtitle].filter(Boolean).join('. ')}
                   style={({ pressed }) => [styles.tile, raised && { boxShadow: cardStyle.boxShadow }, {
                       backgroundColor: selected? colors.accentSoft : raised? colors.card : colors.field,
                       borderColor: selected? colors.accent : 'transparent',
                       opacity: pressed? 0.7 : 1
                   }]}>
            <View style={styles.tileTop}>
                <Icon name={icon} size={28} color={selected? colors.accent : colors.muted}/>
                <Dot selected={selected}/>
            </View>
            <View>
                <Text variant="heading">{title}</Text>
                {subtitle && <Text variant="small">{subtitle}</Text>}
            </View>
        </Pressable>
    )
}

/** One option in a list. `raised` is for outside a card, and `tone` for an icon that needs to stand out. */
export function ChoiceRow({ icon, tone, title, subtitle, selected, raised, onPress }) {
    const { colors, cardStyle } = useTheme()
    return (
        <Pressable onPress={onPress}
                   {...radio(selected)}
                   accessibilityLabel={[title, subtitle].filter(Boolean).join('. ')}
                   style={({ pressed }) => [styles.row, raised && { boxShadow: cardStyle.boxShadow }, {
                       backgroundColor: selected? colors.accentSoft : raised? colors.card : colors.field,
                       borderColor: selected? colors.accent : 'transparent',
                       opacity: pressed? 0.7 : 1
                   }]}>
            {icon && <IconTile name={icon} size={36} tone={tone ?? (selected? 'accent' : 'plain')}/>}
            <View style={styles.fill}>
                <Text variant="label">{title}</Text>
                {subtitle && <Text variant="small">{subtitle}</Text>}
            </View>
            <Dot selected={selected}/>
        </Pressable>
    )
}

/** A small pill that can be on or off: categories, times. */
export function Chip({ label, selected, onPress, ...props }) {
    const { colors } = useTheme()
    return (
        <Pressable onPress={onPress}
                   accessibilityRole="button"
                   accessibilityLabel={label}
                   accessibilityState={{ selected }}
                   hitSlop={{ top: 6, bottom: 6 }}
                   {...props}
                   style={({ pressed }) => [styles.chip, {
                       backgroundColor: selected? colors.link : colors.field,
                       borderColor: selected? colors.link : colors.hairline,
                       opacity: pressed? 0.7 : 1
                   }]}>
            <Text style={[styles.chipText, { color: selected? colors.linkText : colors.text }]}>{label}</Text>
        </Pressable>
    )
}

function Dot({ selected }) {
    const { colors } = useTheme()
    return <Icon name={selected? 'check-circle' : 'circle-outline'} size={22} color={selected? colors.accent : colors.muted}/>
}

const styles = StyleSheet.create({
    fill: { flex: 1 },
    tile: { flex: 1, gap: 14, padding: 14, borderRadius: 18, borderWidth: 1.5 },
    tileTop: { flexDirection: 'row', justifyContent: 'space-between' },
    row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 12, borderRadius: 16, borderWidth: 1.5 },
    chip: { minHeight: 36, justifyContent: 'center', paddingHorizontal: 14, borderRadius: 18, borderWidth: 1 },
    chipText: { fontSize: 14, lineHeight: 20, fontWeight: '600' }
})
