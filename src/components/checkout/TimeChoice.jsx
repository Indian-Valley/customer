import Card from '@/src/components/ui/Card'
import { Chip, ChoiceRow } from '@/src/components/ui/Choice'
import { StyleSheet, View } from 'react-native'

/** As soon as possible, or a time to have it by. `onChange` gets (isASAP, time). */
export default function TimeChoice({ times, isASAP, time, onChange }) {

    const day = times.tomorrow? 'tomorrow' : 'today'

    return (
        <Card title="When?">
            <View style={styles.choices}>
                <ChoiceRow icon="clock-fast"
                           title={times.closed? 'As soon as we open' : 'As soon as possible'}
                           subtitle={`Around ${times.asap}${times.closed? ` ${day}` : ''}`}
                           selected={isASAP}
                           onPress={() => onChange(true, '')}/>
                {times.later.length > 0 && (
                    <ChoiceRow icon="clock-outline"
                               title="Choose a time"
                               subtitle={isASAP || !time? `Up to ${times.later.at(-1)} ${day}` : `${time} ${day}`}
                               selected={!isASAP}
                               onPress={() => onChange(false, time ?? '')}/>
                )}
                {!isASAP && (
                    <View style={styles.times}>
                        {times.later.map(later => (
                            <Chip key={later} label={later} selected={later === time} onPress={() => onChange(false, later)}/>
                        ))}
                    </View>
                )}
            </View>
        </Card>
    )
}

const styles = StyleSheet.create({
    choices: { gap: 10 },
    times: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingTop: 4 }
})
