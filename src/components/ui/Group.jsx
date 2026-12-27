import { Divided } from '@/src/components/ui/Row'
import Text from '@/src/components/ui/Text'
import { useTheme } from '@/src/contexts/ThemeContext'
import { StyleSheet, View } from 'react-native'

/** A titled card holding a list of rows, as in a settings page. */
export default function Group({ title, children }) {
    const { cardStyle } = useTheme()
    return (
        <View style={styles.group}>
            {title && <Text variant="eyebrow" accessibilityRole="header" style={styles.title}>{title}</Text>}
            <View style={cardStyle}><Divided>{children}</Divided></View>
        </View>
    )
}

const styles = StyleSheet.create({
    group: { gap: 8 },
    title: { marginLeft: 4 }
})
