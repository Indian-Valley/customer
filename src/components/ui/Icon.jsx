import { useTheme } from '@/src/contexts/ThemeContext'
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons'
import { StyleSheet, View } from 'react-native'

// One icon family for the whole app: https://pictogrammers.com/library/mdi/
export default function Icon({ name, size = 22, color, style }) {
    const { colors } = useTheme()
    // An icon is a letter in a font, so screen readers would try to read it out.
    return <MaterialCommunityIcons name={name}
                                   size={size}
                                   color={color ?? colors.text}
                                   accessibilityElementsHidden
                                   importantForAccessibility="no"
                                   style={style}/>
}

/** An icon on a soft rounded tile. `tone`: accent, gold, danger or plain. */
export function IconTile({ name, tone = 'accent', size = 40, style }) {
    const { colors } = useTheme()
    const [color, background] = {
        accent: [colors.accent, colors.accentSoft],
        gold: [colors.gold, colors.goldSoft],
        danger: [colors.dangerText, colors.dangerSoft],
        plain: [colors.text, colors.field]
    }[tone]

    return (
        <View style={[styles.tile, { width: size, height: size, borderRadius: size * 0.3, backgroundColor: background }, style]}>
            <Icon name={name} size={Math.round(size * 0.52)} color={color}/>
        </View>
    )
}

const styles = StyleSheet.create({
    tile: { alignItems: 'center', justifyContent: 'center' }
})
