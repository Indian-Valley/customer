import Icon from '@/src/components/ui/Icon'
import Stepper from '@/src/components/ui/Stepper'
import Text from '@/src/components/ui/Text'
import { useTheme } from '@/src/contexts/ThemeContext'
import { money } from '@/src/utils/orders'
import { StyleSheet, View } from 'react-native'

export const POINTS_STEP = 500 // worth £5

/** Spending reward points, £5 at a time, and what this order will earn. */
export default function PointsChoice({ balance, points, most, earning, onPoints }) {

    const { colors } = useTheme()

    const hint = points > 0? `${money(points / 100)} off with ${points} points` :
                 most > 0? `You have ${balance}. Every ${POINTS_STEP} takes £5 off.` :
                 balance >= POINTS_STEP? 'Spend at least £5 to use your points' :
                 `You have ${balance}. Collect ${POINTS_STEP} for £5 off.`

    return (
        <View style={[styles.points, { backgroundColor: colors.goldSoft }]}>
            <Icon name="star-circle" size={28} color={colors.gold}/>
            <View style={styles.words}>
                <Text variant="label">Rewards points</Text>
                <Text variant="small">{hint}</Text>
                <Text variant="small" tone="gold">You'll earn {earning} on this order</Text>
            </View>
            {most > 0 && <Stepper count={points / POINTS_STEP}
                                  name={`${POINTS_STEP} points`}
                                  addDisabled={points >= most}
                                  onAdd={() => onPoints(points + POINTS_STEP)}
                                  onRemove={() => onPoints(points - POINTS_STEP)}/>}
        </View>
    )
}

const styles = StyleSheet.create({
    points: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 16 },
    words: { flex: 1, gap: 1 }
})
