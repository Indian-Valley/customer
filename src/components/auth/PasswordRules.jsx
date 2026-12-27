import Icon from '@/src/components/ui/Icon'
import Text from '@/src/components/ui/Text'
import { useTheme } from '@/src/contexts/ThemeContext'
import { passwordRules } from '@/src/utils/password'
import { StyleSheet, View } from 'react-native'

/** Ticks off what a new password needs as it's typed. */
export default function PasswordRules({ password }) {
    const { colors } = useTheme()
    return (
        <View style={styles.rules}>
            {passwordRules(password).map(({ text, met }) => (
                <View key={text} style={styles.rule} accessible accessibilityLabel={`${text}: ${met? 'done' : 'needed'}`}>
                    <Icon name={met? 'check-circle' : 'circle-outline'} size={18} color={met? colors.accent : colors.muted}/>
                    <Text variant="small" tone={met? 'accent' : 'muted'} style={styles.text}>{text}</Text>
                </View>
            ))}
        </View>
    )
}

const styles = StyleSheet.create({
    rules: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 6 },
    rule: { flexDirection: 'row', alignItems: 'center', gap: 6, width: '50%', minWidth: 150 },
    text: { flexShrink: 1 }
})
