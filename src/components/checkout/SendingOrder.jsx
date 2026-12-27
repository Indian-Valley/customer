import Badge from '@/src/components/ui/Badge'
import Text from '@/src/components/ui/Text'
import { useLayout } from '@/src/contexts/LayoutContext'
import { StyleSheet, View } from 'react-native'

export default function SendingOrder() {

    const { insets } = useLayout()

    return (
        <View style={[styles.page, { paddingLeft: insets.left + 32, paddingRight: insets.right + 32 }]}>
            <Badge icon="chef-hat" busy/>
            <View style={styles.words}>
                <Text variant="title" center accessibilityRole="header">Placing your order</Text>
                <Text tone="muted" center>This only takes a moment.</Text>
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    page: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 24 },
    words: { gap: 6 }
})
