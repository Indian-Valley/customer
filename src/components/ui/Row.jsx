import { Hairline } from '@/src/components/ui/Card'
import Icon, { IconTile } from '@/src/components/ui/Icon'
import Text from '@/src/components/ui/Text'
import { useTheme } from '@/src/contexts/ThemeContext'
import { Children, Fragment } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'

/**
 * One line in a card: an icon, a title and a subtitle. Rows that can be pressed get an arrow, or
 * `external` for ones that leave the app. `right` replaces the arrow (`false` for none).
 */
export default function Row({ icon, tone, title, subtitle, right, external = false, onPress, ...props }) {

    const { colors } = useTheme()

    const content = (<>
        {icon && <IconTile name={icon} tone={tone}/>}
        <View style={styles.words}>
            <Text variant="label" tone={tone === 'danger'? 'danger' : undefined}>{title}</Text>
            {subtitle && <Text variant="small">{subtitle}</Text>}
        </View>
        {right ?? (onPress && <Icon name={external? 'open-in-new' : 'chevron-right'}
                                    size={external? 18 : 22}
                                    color={colors.muted}/>)}
    </>)

    if (!onPress) return <View style={styles.row} {...props}>{content}</View>

    return (
        <Pressable onPress={onPress}
                   accessibilityRole={external? 'link' : 'button'}
                   {...props}
                   style={({ pressed }) => [styles.row, { opacity: pressed? 0.55 : 1 }]}>
            {content}
        </Pressable>
    )
}

/** Puts a thin line between each of its children. */
export function Divided({ children }) {
    return Children.toArray(children).map((child, i) => (
        <Fragment key={child.key}>
            {i > 0 && <Hairline/>}
            {child}
        </Fragment>
    ))
}

const styles = StyleSheet.create({
    row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64, paddingHorizontal: 16, paddingVertical: 12 },
    words: { flex: 1, gap: 1 }
})
