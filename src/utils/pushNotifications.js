import ApiManager from '@/src/apiManager/apiManager'
import Constants from 'expo-constants'
import * as Notifications from 'expo-notifications'
import { Platform } from 'react-native'

// While the app is open, updates arrive over the live connection and show as a toast, so don't
// show the system banner as well.
Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowBanner: false,
        shouldShowList: true,
        shouldPlaySound: false,
        shouldSetBadge: false
    })
})

let registeredToken = null

/**
 * Register this phone for push notifications, or update what it wants to receive.
 * Asks for the system permission if it hasn't been decided yet. Returns false if not allowed.
 */
export async function registerForPush({ orderUpdates, offers, other }) {
    if (Platform.OS === 'android') {
        // Android 13+ only shows the permission prompt once a channel exists.
        await Notifications.setNotificationChannelAsync('default', {
            name: 'Notifications',
            importance: Notifications.AndroidImportance.HIGH
        })
    }

    let { granted, canAskAgain } = await Notifications.getPermissionsAsync()
    if (!granted && canAskAgain) granted = (await Notifications.requestPermissionsAsync()).granted
    if (!granted) return false

    const { data: token } = await Notifications.getExpoPushTokenAsync({
        projectId: Constants.expoConfig.extra.eas.projectId
    })

    const res = await ApiManager.registerPushToken({
        token, platform: Platform.OS, order_updates: orderUpdates, offers, other
    })
    if (!res.success) throw new Error(res.error)

    registeredToken = token
    return true
}

/** Stop pushes to this phone. Call before signing out, while the customer is still signed in. */
export async function unregisterFromPush() {
    if (!registeredToken) return
    try {
        const res = await ApiManager.removePushToken(registeredToken)
        if (!res.success) throw new Error(res.error)
        registeredToken = null
    } catch (err) {
        console.log('Failed to unregister from push notifications', err)
    }
}
