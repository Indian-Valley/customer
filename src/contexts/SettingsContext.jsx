import { get, save } from '@/src/storage'
import { createContext, useContext, useEffect, useState } from 'react'


const SettingsContext = createContext()
const defaultSettings = {
    followSystemTheme: true,
    darkMode: false,
    notificationsEnabled: true,
    notificationsOrderStatus: true,
    notificationsOffers: true,
    notificationsOther: true,
}

export function SettingsProvider({ children }) {

    const [settings, setSettings] = useState(defaultSettings)

    const loadSettings = async () => {
        const saved = await get('appSettings')
        if (saved) {
            console.log('Settings loaded: ', saved)
            setSettings(saved)
        } else {
            console.log('No settings found')
        }
    }

    const updateSetting = async (key, value) => {
        try {
            const newSettings = { ...settings, [key]: value }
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
        loadSettings()
    }, [])

    return (
        <SettingsContext.Provider value={{ settings, updateSetting, resetSettings }}>
            {children}
        </SettingsContext.Provider>
    )
}

export function useSettings() {
    return useContext(SettingsContext)
}