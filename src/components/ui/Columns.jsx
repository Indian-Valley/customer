import { Children } from 'react'
import { StyleSheet, View } from 'react-native'

/**
 * Lays its children out in `count` equal columns, filling across: 1st, 2nd | 3rd, 4th. Each column
 * packs its own cards, so one opening doesn't leave a hole beside it.
 */
export default function Columns({ count = 1, gap = 16, children }) {
    const items = Children.toArray(children)
    if (count === 1) return <View style={{ gap }}>{items}</View>

    return (
        <View style={[styles.row, { gap }]}>
            {Array.from({ length: count }, (_, column) => (
                <View key={column} style={[styles.column, { gap }]}>
                    {items.filter((_, i) => i % count === column)}
                </View>
            ))}
        </View>
    )
}

const styles = StyleSheet.create({
    row: { flexDirection: 'row', alignItems: 'flex-start' },
    column: { flex: 1 }
})
