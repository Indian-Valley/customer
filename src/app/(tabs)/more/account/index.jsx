import ApiManager from '@/src/apiManager/apiManager'
import { Loading } from '@/src/components/ui/Feedback'
import Group from '@/src/components/ui/Group'
import Row from '@/src/components/ui/Row'
import Screen from '@/src/components/ui/Screen'
import { useAuth } from '@/src/contexts/AuthContexts'
import { supabase } from '@/src/lib/supabase'
import { CANCEL, showDialog } from '@/src/utils/dialog'
import { unregisterFromPush } from '@/src/utils/pushNotifications'

import { useRouter } from 'expo-router'
import { useState } from 'react'
import { StyleSheet } from 'react-native'

export default function AccountScreen() {

    const router = useRouter()
    const { user, userDataLoading } = useAuth()
    const [busy, setBusy] = useState(false)

    const logOut = async () => {
        setBusy(true)
        await unregisterFromPush()
        const { error } = await supabase.auth.signOut()
        if (error) showDialog({ icon: 'alert-circle-outline', tone: 'danger', title: 'We couldn\'t log you out', text: 'Please try again.' })
        setBusy(false)
    }

    const deleteAccount = async () => {
        setBusy(true)
        try {
            const res = await ApiManager.deleteAccount(user.user_id)
            if (res.error) throw new Error(res.error)
            showDialog({ icon: 'hand-wave-outline', title: 'Account deleted', text: 'We\'re sorry to see you go.' })
            await logOut()
        } catch (err) {
            console.log('Failed to delete account', err)
            showDialog({ icon: 'alert-circle-outline', tone: 'danger', title: 'We couldn\'t delete your account', text: 'Please try again later.' })
            setBusy(false)
        }
    }

    const confirmLogOut = () => showDialog({
        icon: 'logout',
        tone: 'gold',
        title: 'Log out?',
        text: 'You can still browse the menu. You\'ll need to log in again to order.',
        actions: [{ title: 'Log out', onPress: logOut }, CANCEL]
    })

    const confirmDelete = () => showDialog({
        icon: 'trash-can-outline',
        tone: 'danger',
        title: 'Delete your account?',
        text: 'You\'ll lose your saved addresses, order history and rewards points. This can\'t be undone.',
        actions: [{ title: 'Delete account', variant: 'danger', onPress: deleteAccount }, CANCEL]
    })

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
