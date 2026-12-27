import { allowedToNotify } from '@/src/utils/pushNotifications'
import * as Notifications from 'expo-notifications'
import { useEffect, useState } from 'react'
import { AppState, Linking } from 'react-native'

/**
 * Whether the customer has `refused` to let this device show our notifications, either when it
 * asked them (`asked` says if it has) or in its settings. As they can change it there, that's
 * checked again whenever they come back to the app.
 *
 * `ask` brings up the device's question, or its settings if it doesn't let us ask any more.
 */
export default function useNotificationPermission(asked) {

    const [permission, setPermission] = useState(null) // until it's known

    const blocked = permission !== null && !permission.granted && !permission.canAskAgain
    const refused = blocked || (asked && permission?.granted === false)

    const check = () => Notifications.getPermissionsAsync().then(setPermission).catch(() => {})

    useEffect(() => {
        check()
        const subscription = AppState.addEventListener('change', state => { if (state === 'active') check() })
        return () => subscription.remove()
    }, [])

    const ask = async () => {
        if (blocked) return Linking.openSettings()
        await allowedToNotify().catch(() => {})
        await check()
    }

    return { refused, ask }
}
