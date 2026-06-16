import { createContext, useContext, useEffect, useState } from 'react'
import { Appearance } from 'react-native'
import { useSettings } from '@/src/contexts/SettingsContext'
import { darkTheme, lightTheme } from '@/src/theme'


const ThemeContext = createContext()

export function ThemeProvider({ children }) {

    const [theme, setTheme] = useState(Appearance.getColorScheme())

    const { settings } = useSettings()

    useEffect(() => {
        const listener = Appearance.addChangeListener(({ colorScheme }) => {
            if (settings.followSystemTheme) setTheme(colorScheme);
        });

        return () => listener.remove();
    }, [settings.followSystemTheme]);

    useEffect(() => {
        if (settings.followSystemTheme) {
            setTheme(Appearance.getColorScheme());
        } else {
            if (settings.darkMode) {
                setTheme('dark');
            } else {
                setTheme('light');
            }
        }
    }, [settings.darkMode, settings.followSystemTheme]);

    return (
        <ThemeContext.Provider value={ (theme==='dark')? darkTheme : lightTheme }>
            {children}
        </ThemeContext.Provider>
    );
}

export function useTheme() {
    return useContext(ThemeContext);
}