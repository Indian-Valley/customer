import { get, save } from '@/src/storage'
import { createContext, useContext, useEffect, useState } from 'react'


const SettingsContext = createContext()

const defaultSettings = {
    followSystemTheme: true,
    darkMode: false,
    notificationsEnabled: true,
    notificationsOrderStatus: true,
    // Off until the customer opts in (see usePushNotifications).
    notificationsOffers: false,
    notificationsOther: false
}

export function SettingsProvider({ children }) {

    const [settings, setSettings] = useState(defaultSettings)
    const [settingsLoaded, setSettingsLoaded] = useState(false)

    const loadSettings = async () => {
        const saved = await get('appSettings')
        if (saved) {
            console.log('Settings loaded: ', saved)
            setSettings(saved)
        } else {
            console.log('No settings found')
        }
    }

    const updateSetting = (key, value) => updateSettings({ [key]: value })

    const updateSettings = async (changes) => {
        try {
            const newSettings = { ...settings, ...changes }
            setSettings(newSettings)
            await save('appSettings', newSettings)
        } catch (err) {
            console.error('Failed to save setting', err)
        }
    }

    const resetSettings = async () => {
        try {
            setSettings(defaultSettings)
            await save('appSettings', defaultSettings)
        } catch (err) {
            console.error('Failed to reset setting', err)
        }
    }

    useEffect(() => {
        loadSettings().finally(() => setSettingsLoaded(true))
    }, [])

    return (
        <SettingsContext.Provider value={{ settings, settingsLoaded, updateSetting, updateSettings, resetSettings }}>
            {children}
        </SettingsContext.Provider>
    )
}

export function useSettings() {
    return useContext(SettingsContext)
}