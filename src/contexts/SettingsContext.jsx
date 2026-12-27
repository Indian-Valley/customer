import { get, save } from '@/src/storage'
import { createContext, useContext, useEffect, useState } from 'react'

const ASKED_KEY = 'askedAboutNotifications'

const SettingsContext = createContext()

const defaultSettings = {
    followSystemTheme: true,
    darkMode: false,
    notificationsEnabled: true,
    notificationsOrderStatus: true,
    // Off until the customer opts in (see notificationChoices).
    notificationsOffers: false,
    notificationsOther: false
}

export function SettingsProvider({ children }) {

    const [settings, setSettings] = useState(defaultSettings)
    const [settingsLoaded, setSettingsLoaded] = useState(false)
    const [askedAboutNotifications, setAskedAboutNotifications] = useState(null) // null until read from storage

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

    /** Saves one of the NOTIFICATION_CHOICES. Once they've answered, customers aren't asked again. */
    const chooseNotifications = choice => {
        updateSettings(choice.settings)
        setAskedAboutNotifications(true)
        save(ASKED_KEY, true)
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
        get(ASKED_KEY).then(asked => setAskedAboutNotifications(asked === true))
    }, [])

    return (
        <SettingsContext.Provider value={{
            settings, settingsLoaded, updateSetting, updateSettings, resetSettings,
            askedAboutNotifications, chooseNotifications
        }}>
            {children}
        </SettingsContext.Provider>
    )
}

export function useSettings() {
    return useContext(SettingsContext)
}