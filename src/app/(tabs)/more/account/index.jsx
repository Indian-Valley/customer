import { useAuth } from '@/src/contexts/AuthContexts'
import { useTheme } from '@/src/contexts/ThemeContext'
import { supabase } from '@/src/lib/supabase'
import { Icon, ListItem } from '@rneui/themed'

import { useRouter } from 'expo-router'
import { useColorScheme } from 'nativewind'
import React, { useState } from 'react'

import { ActivityIndicator, Alert, ScrollView, TouchableOpacity, View } from 'react-native'
import ApiManager from '../../../../apiManager/apiManager'
import Header from '../../../../components/Header'

export default function AccountScreen() {

    const navigation = useRouter()
    const { colors, shadowStyle, textStyle, backgroundStyle } = useTheme()
    const { colorScheme, setColorScheme } = useColorScheme()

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

    const handleLogout = () => {
        const { error } = supabase.auth.signOut()
        if (error) {
            Alert.alert('Logout', 'Error signing out')
        }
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

                    <View className="border-y border-gray-500 mt-4">

                        <ListItem onPress={() => navigation.navigate('/more/account/edit-data')}
                                  bottomDivider
                                  Component={TouchableOpacity}
                                  containerStyle={{ backgroundColor: colors.card, padding: 16 }}>
                            <Icon name="person" size={30} color={colors.text}/>
                            <ListItem.Content>
                                <ListItem.Title style={textStyle}>Edit Personal Details</ListItem.Title>
                            </ListItem.Content>

                            <Icon name="edit" size={30} color={colors.text}/>
                            <ListItem.Chevron color={colors.text}/>
                        </ListItem>

                        <ListItem onPress={() => navigation.push('/more/account/change-password')}
                                  bottomDivider
                                  Component={TouchableOpacity}
                                  containerStyle={{ backgroundColor: colors.card, padding: 16 }}>
                            <Icon name="lock" size={30} color={colors.text}/>
                            <ListItem.Content>
                                <ListItem.Title style={textStyle}>Change Password</ListItem.Title>
                            </ListItem.Content>

                            <ListItem.Chevron color={colors.text}/>
                        </ListItem>

                        <ListItem onPress={() => navigation.push('/more/account/delivery-address')}
                                  bottomDivider
                                  Component={TouchableOpacity}
                                  containerStyle={{ backgroundColor: colors.card, padding: 16 }}>
                            <Icon name="location-city" size={30} color={colors.text}/>
                            <ListItem.Content>
                                <ListItem.Title style={textStyle}>Delivery Address</ListItem.Title>
                            </ListItem.Content>

                            <ListItem.Chevron color={colors.text}/>
                        </ListItem>
                    </View>
                    <View className="border-y border-gray-500 mt-4">

                        <ListItem onPress={onLogout}
                                  bottomDivider
                                  Component={TouchableOpacity}
                                  containerStyle={{ backgroundColor: colors.card, padding: 16 }}>
                            <Icon name="logout" size={30} color={colors.text}/>
                            <ListItem.Content>
                                <ListItem.Title style={textStyle}>Logout</ListItem.Title>
                            </ListItem.Content>
                        </ListItem>
                    </View>
                    <View className="border-y border-gray-500 mt-4">

                        <ListItem onPress={onDelete}
                                  Component={TouchableOpacity}
                                  containerStyle={{ backgroundColor: colors.card, padding: 16 }}>
                            <Icon name="delete" size={30} color={colors.danger}/>
                            <ListItem.Content>
                                <ListItem.Title style={{ color: colors.danger, fontWeight: 'bold' }}>Delete
                                    Account</ListItem.Title>
                            </ListItem.Content>

                        </ListItem>

                    </View>

                    <View className="w-full h-32"/>
                </ScrollView>
            )}
        </View>
    )
}