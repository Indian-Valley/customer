import { useSettings } from '@/src/contexts/SettingsContext'
import { darkTheme, lightTheme } from '@/src/theme'
import { createContext, useContext, useEffect } from 'react'
import { Appearance, useColorScheme } from 'react-native'

const ThemeContext = createContext()

export function ThemeProvider({ children }) {

    const { settings: { followSystemTheme, darkMode } } = useSettings()
    const deviceScheme = useColorScheme()

    // Passed on to the device, so that its keyboard, alerts and buttons match a theme chosen here.
    useEffect(() => {
        Appearance.setColorScheme(followSystemTheme? 'auto' : darkMode? 'dark' : 'light')
    }, [followSystemTheme, darkMode])

    const isDark = followSystemTheme? deviceScheme === 'dark' : darkMode
    const theme = isDark? darkTheme : lightTheme

    return (
        <ThemeContext.Provider value={theme}>
            {children}
        </ThemeContext.Provider>
    )
}

export function useTheme() {
    return useContext(ThemeContext)
}
