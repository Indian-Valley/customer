import { unregisterFromPush } from '@/src/utils/pushNotifications'
import ApiManager from '@/src/apiManager/apiManager'
import Header from '../../../../components/ui/Header/Header'
import { MenuRow, SectionLabel } from '@/src/components/settings/MenuRow'
import { useAuth } from '@/src/contexts/AuthContexts'
import { useTheme } from '@/src/contexts/ThemeContext'
import { supabase } from '@/src/lib/supabase'

import { useRouter } from 'expo-router'
import { useState } from 'react'

import { ActivityIndicator, Alert, ScrollView, StyleSheet, View } from 'react-native'

export default function AccountScreen() {

    const navigation = useRouter()
    const { colors, textStyle, backgroundStyle, boxShadowStyle } = useTheme()

    const { user, userDataLoading } = useAuth()

    const [loading, setLoading] = useState(false)

    const onLogout = async () => {
        Alert.alert('Confirm', 'Are you sure you want to logout?', [
            {
                text: 'Cancel',
                style: 'cancel'
            }, {
                text: 'Logout',
                onPress: handleLogout,
                style: 'destructive'
            }
        ])
    }

    const handleLogout = async () => {
        setLoading(true)
        await unregisterFromPush()
        const { error } = await supabase.auth.signOut()
        if (error) {
            Alert.alert('Logout', 'Error signing out')
        }
        setLoading(false)

    }

    const onDelete = async () => {
        Alert.alert('Confirm', 'Are you sure you want to delete your account?', [
            {
                text: 'Cancel',
                style: 'cancel'
            }, {
                text: 'Delete',
                onPress: handleDelete,
                style: 'destructive'
            }
        ])
    }

    const handleDelete = async () => {
        setLoading(true)
        console.log(user)
        const res = await ApiManager.deleteAccount(user.user_id)

        if (res.error) {
            setLoading(false)
            Alert.alert('Delete Account', 'Failed to delete account. Please try again later.')
            console.log(res)
        } else {
            Alert.alert('Delete', 'Account deleted successfully')
            handleLogout()
        }
    }

    return (
        <View style={backgroundStyle} className="flex-1">
            <Header title="Account" hasBack={true} padding={4}/>
            {userDataLoading || loading? (
                <View className={'flex-row justify-center bottom-2 rounded-3xl mx-auto py-4'}>
                    <ActivityIndicator className="m-4"
                                       size="large"/>
                </View>
            ) : (
                 <ScrollView showsVerticalScrollIndicator={false}>
                     {/* ── Your Details ── */}
                     <View>
                         <SectionLabel label="YOUR DETAILS" colors={colors}/>
                         <View style={[{ backgroundColor: colors.card }, boxShadowStyle, styles.card]}>
                             <MenuRow icon="person"
                                      label="Edit Personal Details"
                                      subtitle="View & edit your account name, mobile, and email"
                                      onPress={() => navigation.navigate('/(tabs)/more/account/edit-data')}
                                      colors={colors}
                                      textStyle={textStyle}/>
                             <MenuRow icon="lock"
                                      label="Change Password"
                                      subtitle="Change the password you use to login"
                                      onPress={() => navigation.navigate('/(tabs)/more/account/change-password')}
                                      colors={colors}
                                      textStyle={textStyle}/>
                             <MenuRow icon="home"
                                      label="Delivery Address"
                                      subtitle="View, edit & add delivery addresses"
                                      onPress={() => navigation.navigate('/(tabs)/more/account/delivery-address')}
                                      colors={colors}
                                      textStyle={textStyle}/>
                         </View>
                     </View>

                     {/* ── Account Actions ── */}
                     <View>
                         <SectionLabel label="ACCOUNT ACTIONS" colors={colors}/>
                         <View style={[{ backgroundColor: colors.card }, boxShadowStyle, styles.card]}>
                             <MenuRow icon="logout"
                                      label="Logout"
                                      subtitle=""
                                      onPress={onLogout}
                                      colors={{
                                          defaultText: colors.defaultText,
                                          border: colors.border,
                                          link: colors.help
                                      }}
                                      textStyle={textStyle}/>
                             <MenuRow icon="delete"
                                      label="Delete Account"
                                      subtitle="This will log you out of the app and delete your account"
                                      onPress={onDelete}
                                      colors={{
                                          defaultText: colors.defaultText,
                                          border: colors.border,
                                          link: colors.danger
                                      }}
                                      textStyle={textStyle}/>
                         </View>
                     </View>

                     <View className="w-full h-32"/>
                 </ScrollView>
             )}
        </View>
    )
}

const styles = StyleSheet.create({
    card: {
        marginHorizontal: 16,
        borderRadius: 20,
        overflow: 'hidden'
    }
})
