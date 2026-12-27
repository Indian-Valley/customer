import { Hairline } from '@/src/components/ui/Card'
import Text from '@/src/components/ui/Text'
import { money } from '@/src/utils/orders'
import { StyleSheet, View } from 'react-native'

/** How an order adds up. `costs` is a list of [label, amount, takenOff]; an amount can be text ("Free"). */
export default function Costs({ costs, total }) {
    return (
        <View style={styles.costs}>
            {costs.map(([label, amount, takenOff]) => (
                <View key={label} style={styles.line}>
                    <Text variant="small">{label}</Text>
                    <Text variant="small" tone={takenOff || typeof amount === 'string'? 'accent' : 'text'} style={styles.amount}>
                        {typeof amount === 'string'? amount : (takenOff? '−' : '') + money(amount)}
                    </Text>
                </View>
            ))}
            <Hairline inset={0} style={styles.rule}/>
            <View style={styles.line}>
                <Text variant="heading">Total</Text>
                <Text variant="heading" style={styles.amount}>{money(total)}</Text>
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    costs: { gap: 6 },
    line: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
    amount: { fontVariant: ['tabular-nums'] },
    rule: { marginVertical: 4 }
})
