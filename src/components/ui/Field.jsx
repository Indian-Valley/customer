import Icon from '@/src/components/ui/Icon'
import Text from '@/src/components/ui/Text'
import { useTheme } from '@/src/contexts/ThemeContext'
import { useState } from 'react'
import { Pressable, StyleSheet, TextInput, View } from 'react-native'

/**
 * A text box with its label above it. Accepts every TextInput prop. Password boxes
 * (secureTextEntry) get a button to show what's been typed, and `onClear` adds one to empty the box.
 */
export default function Field({ label, optional = false, icon, hint, error, style, multiline, secureTextEntry, readOnly, onClear, ...props }) {

    const { colors } = useTheme()
    const [focused, setFocused] = useState(false)
    const [hidden, setHidden] = useState(true)

    return (
        <View style={[styles.field, style]}>
            {label && (
                <Text variant="label" style={styles.label}>
                    {label}{optional && <Text variant="small"> (optional)</Text>}
                </Text>
            )}

            <View style={[styles.box, multiline && styles.multiline, {
                backgroundColor: colors.field,
                borderColor: error? colors.dangerText : focused? colors.accent : colors.hairline,
                opacity: readOnly? 0.6 : 1
            }]}>
                {icon && <Icon name={icon} size={20} color={focused? colors.accent : colors.muted}/>}
                <TextInput accessibilityLabel={label}
                           placeholderTextColor={colors.muted}
                           maxFontSizeMultiplier={1.4}
                           {...props}
                           multiline={multiline}
                           readOnly={readOnly}
                           selection={readOnly? { start: 0, end: 0 } : undefined} // shows the start of it, if it's too long
                           secureTextEntry={secureTextEntry && hidden}
                           onFocus={() => setFocused(true)}
                           onBlur={() => setFocused(false)}
                           style={[styles.input, multiline && styles.multilineInput, { color: colors.text }]}/>
                {onClear && props.value !== '' && (
                    <Pressable onPress={onClear} hitSlop={12} accessibilityRole="button" accessibilityLabel="Clear">
                        <Icon name="close-circle" size={20} color={colors.muted}/>
                    </Pressable>
                )}
                {secureTextEntry && (
                    <Pressable onPress={() => setHidden(!hidden)}
                               hitSlop={12}
                               accessibilityRole="button"
                               accessibilityLabel={hidden? 'Show password' : 'Hide password'}>
                        <Icon name={hidden? 'eye-outline' : 'eye-off-outline'} size={20} color={colors.muted}/>
                    </Pressable>
                )}
            </View>

            {(error || hint) && <Text variant="small" tone={error? 'danger' : 'muted'} style={styles.hint}>{error || hint}</Text>}
        </View>
    )
}

const styles = StyleSheet.create({
    field: { gap: 6 },
    label: { marginLeft: 4, fontSize: 14 },
    box: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        minHeight: 50,
        borderRadius: 14,
        borderWidth: 1,
        paddingHorizontal: 14
    },
    multiline: { alignItems: 'flex-start', paddingVertical: 4 },
    input: { flex: 1, fontSize: 16, paddingVertical: 12 },
    multilineInput: { minHeight: 76, textAlignVertical: 'top', lineHeight: 21, paddingTop: 10 },
    hint: { marginLeft: 4 }
})
