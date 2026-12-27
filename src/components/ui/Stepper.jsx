import { IconButton } from '@/src/components/ui/Button'
import Text from '@/src/components/ui/Text'
import { StyleSheet, View } from 'react-native'

/** − 2 + for changing how many of something. Shows only the + while the count is 0. */
export default function Stepper({ count, name, onAdd, onRemove, addDisabled = false, size = 34 }) {
    return (
        <View style={styles.row}>
            {count > 0 && (<>
                <IconButton name="minus" label={`Remove one ${name}`} size={size} onPress={onRemove}/>
                <Text variant="heading"
                      center
                      maxFontSizeMultiplier={1.2}
                      accessibilityLabel={`${count} ${name}`}
                      style={styles.count}>
                    {count}
                </Text>
            </>)}
            <IconButton name="plus"
                        label={`Add ${name}`}
                        tone="solid"
                        size={size}
                        disabled={addDisabled}
                        onPress={onAdd}
                        style={addDisabled && styles.disabled}/>
        </View>
    )
}

const styles = StyleSheet.create({
    row: { flexDirection: 'row', alignItems: 'center' },
    count: { minWidth: 32, fontVariant: ['tabular-nums'] },
    disabled: { opacity: 0.35 }
})
