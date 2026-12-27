import ApiManager from '@/src/apiManager/apiManager'
import { Loading } from '@/src/components/ui/Feedback'
import Group from '@/src/components/ui/Group'
import Row from '@/src/components/ui/Row'
import Screen from '@/src/components/ui/Screen'
import { useAuth } from '@/src/contexts/AuthContexts'
import { supabase } from '@/src/lib/supabase'
import { unregisterFromPush } from '@/src/utils/pushNotifications'

import { useRouter } from 'expo-router'
import { useState } from 'react'
import { Alert, StyleSheet } from 'react-native'

export default function AccountScreen() {

    const router = useRouter()
    const { user, userDataLoading } = useAuth()
    const [busy, setBusy] = useState(false)

    const logOut = async () => {
        setBusy(true)
        await unregisterFromPush()
        const { error } = await supabase.auth.signOut()
        if (error) Alert.alert('Log out', 'We couldn\'t log you out. Please try again.')
        setBusy(false)
    }

    const deleteAccount = async () => {
        setBusy(true)
        try {
            const res = await ApiManager.deleteAccount(user.user_id)
            if (res.error) throw new Error(res.error)
            Alert.alert('Account deleted', 'We\'re sorry to see you go.')
            await logOut()
        } catch (err) {
            console.log('Failed to delete account', err)
            Alert.alert('Delete account', 'We couldn\'t delete your account. Please try again later.')
            setBusy(false)
        }
    }

    const confirmLogOut = () => Alert.alert('Log out?', undefined, [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Log out', style: 'destructive', onPress: logOut }
    ])

    const confirmDelete = () => Alert.alert('Delete your account?', 'You\'ll lose your saved addresses, order history and rewards points. This can\'t be undone.', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete account', style: 'destructive', onPress: deleteAccount }
    ])

    return (
        <Screen title="Account" hasBack contentStyle={styles.page}>
            {userDataLoading || busy? <Loading/> : (<>
                <Group title="Your details">
                    <Row icon="account-outline" title="Personal details" subtitle="Name and phone number" onPress={() => router.navigate('/more/account/edit-data')}/>
                    <Row icon="map-marker-outline" title="Delivery addresses" subtitle="Add, change or remove" onPress={() => router.navigate('/more/account/delivery-address')}/>
                    <Row icon="lock-outline" title="Change password" onPress={() => router.navigate('/more/account/change-password')}/>
                </Group>
                <Group>
                    <Row icon="logout" tone="gold" title="Log out" right={false} onPress={confirmLogOut}/>
                    <Row icon="trash-can-outline" tone="danger" title="Delete account" subtitle="Removes your account and points" right={false} onPress={confirmDelete}/>
                </Group>
            </>)}
        </Screen>
    )
}

const styles = StyleSheet.create({
    page: { gap: 24 }
})
