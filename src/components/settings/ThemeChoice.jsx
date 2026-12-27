import { ChoiceTile } from '@/src/components/ui/Choice'
import { useSettings } from '@/src/contexts/SettingsContext'
import { tick } from '@/src/utils/haptics'
import { themeFlicked } from '@/src/utils/surprises'
import { StyleSheet, View } from 'react-native'

const THEMES = [
    { title: 'Auto', icon: 'theme-light-dark', settings: { followSystemTheme: true } },
    { title: 'Light', icon: 'white-balance-sunny', settings: { followSystemTheme: false, darkMode: false } },
    { title: 'Dark', icon: 'weather-night', settings: { followSystemTheme: false, darkMode: true } }
]

/** How the app looks. Auto goes along with the device. `raised` is for outside a card. */
export default function ThemeChoice({ raised }) {

    const { settings, updateSettings } = useSettings()

    const isChosen = theme => Object.entries(theme.settings).every(([key, value]) => settings[key] === value)

    const choose = theme => {
        tick()
        updateSettings(theme.settings)
        themeFlicked()
    }

    return (
        <View style={styles.tiles} accessibilityRole="radiogroup">
            {THEMES.map(theme => (
                <ChoiceTile key={theme.title}
                            icon={theme.icon}
                            title={theme.title}
                            selected={isChosen(theme)}
                            raised={raised}
                            onPress={() => choose(theme)}/>
            ))}
        </View>
    )
}

const styles = StyleSheet.create({
    tiles: { flexDirection: 'row', gap: 10 }
})
