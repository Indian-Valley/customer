import Card from '@/src/components/ui/Card'
import { ChoiceTile } from '@/src/components/ui/Choice'
import Group from '@/src/components/ui/Group'
import Row from '@/src/components/ui/Row'
import Screen from '@/src/components/ui/Screen'
import Text from '@/src/components/ui/Text'
import Toggle from '@/src/components/ui/Toggle'
import { useAuth } from '@/src/contexts/AuthContexts'
import { useSettings } from '@/src/contexts/SettingsContext'
import useContactPreferences from '@/src/hooks/useContactPreferences'
import { isMobile } from '@/src/utils/phone'

import * as Notifications from 'expo-notifications'
import { useFocusEffect, useRouter } from 'expo-router'
import { useCallback, useState } from 'react'
import { Alert, Linking, StyleSheet, View } from 'react-native'

const THEMES = [
    { title: 'Auto', icon: 'theme-light-dark', settings: { followSystemTheme: true } },
    { title: 'Light', icon: 'white-balance-sunny', settings: { followSystemTheme: false, darkMode: false } },
    { title: 'Dark', icon: 'weather-night', settings: { followSystemTheme: false, darkMode: true } }
]

const NOTIFICATIONS = [
    { key: 'notificationsOrderStatus', title: 'Order updates', subtitle: 'When your order is on its way or ready' },
    { key: 'notificationsOffers', title: 'Special offers', subtitle: 'Deals and events' },
    { key: 'notificationsOther', title: 'News', subtitle: 'New dishes and announcements' }
]

export default function SettingsScreen() {

    const router = useRouter()
    const { user } = useAuth()
    const { settings, updateSetting, updateSettings, resetSettings } = useSettings()
    const { canEmail, canText, preferences, updatePreferences, resetPreferences } = useContactPreferences()

    // Turned off for the whole app in the phone's own settings, where only the customer can undo it.
    const [blocked, setBlocked] = useState(false)
    useFocusEffect(useCallback(() => {
        Notifications.getPermissionsAsync().then(({ granted, canAskAgain }) => setBlocked(!granted && !canAskAgain))
    }, [settings.notificationsEnabled]))

    const isChosen = theme => Object.entries(theme.settings).every(([key, value]) => settings[key] === value)

    const reset = () => {
        resetSettings()
        resetPreferences()
    }

    const confirmReset = () => Alert.alert('Reset settings?', 'This puts everything on this page back to how it was at first.', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Reset', style: 'destructive', onPress: reset }
    ])

    const preference = name => ({
        value: preferences[name],
        onValueChange: value => updatePreferences({ [name]: value }),
        style: styles.toggle
    })

    return (
        <Screen title="Settings" hasBack contentStyle={styles.page}>
            <View style={styles.group}>
                <Text variant="eyebrow" accessibilityRole="header" style={styles.groupTitle}>Appearance</Text>
                <Card>
                    <View style={styles.themes} accessibilityRole="radiogroup">
                        {THEMES.map(theme => (
                            <ChoiceTile key={theme.title}
                                        icon={theme.icon}
                                        title={theme.title}
                                        selected={isChosen(theme)}
                                        onPress={() => updateSettings(theme.settings)}/>
                        ))}
                    </View>
                </Card>
            </View>

            <Group title="Notifications">
                <Toggle title="Allow notifications"
                        subtitle="Pop-ups on this device"
                        value={settings.notificationsEnabled}
                        onValueChange={value => updateSetting('notificationsEnabled', value)}
                        style={styles.toggle}/>
                {NOTIFICATIONS.map(({ key, title, subtitle }) => (
                    <Toggle key={key}
                            title={title}
                            subtitle={subtitle}
                            value={settings.notificationsEnabled && !!settings[key]}
                            disabled={!settings.notificationsEnabled}
                            onValueChange={value => updateSetting(key, value)}
                            style={styles.toggle}/>
                ))}
                {settings.notificationsEnabled && blocked && (
                    <Row icon="bell-off-outline"
                         tone="danger"
                         title="Blocked on this device"
                         subtitle="Allow notifications for Indian Valley in your device's settings"
                         external
                         onPress={() => Linking.openSettings()}/>
                )}
            </Group>

            {preferences && canEmail && (
                <Group title="Email">
                    <Toggle title="Order receipts" subtitle={`Sent to ${user.email}`} {...preference('email_orders')}/>
                    <Toggle title="Offers and news" subtitle="Deals, events and new dishes" {...preference('email_offers')}/>
                </Group>
            )}

            {preferences && canText && (
                <Group title="Text messages">
                    {isMobile(user.tel)? [
                        <Toggle key="orders" title="Order updates" subtitle="When your order is on its way or ready" {...preference('sms_orders')}/>,
                        <Toggle key="offers" title="Offers and news" subtitle="Deals, events and new dishes" {...preference('sms_offers')}/>
                    ] : (
                        <Row icon="cellphone-message"
                             title="Add your mobile number"
                             subtitle="To get order updates and offers by text"
                             onPress={() => router.push('/more/account/edit-data')}/>
                    )}
                </Group>
            )}

            <Group>
                <Row icon="restore" tone="danger" title="Reset settings" right={false} onPress={confirmReset}/>
            </Group>
        </Screen>
    )
}

const styles = StyleSheet.create({
    page: { gap: 24 },
    group: { gap: 8 },
    groupTitle: { marginLeft: 4 },
    themes: { flexDirection: 'row', gap: 10 },
    toggle: { paddingHorizontal: 16, paddingVertical: 12 }
})
