import Header from '../../../../components/ui/Header/Header'
import Input from '@/src/components/ui/Input'
import LoadingButton from '@/src/components/ui/LoadingButton'
import LoadingScreen from '@/src/components/screen/LoadingScreen'
import { useAuth } from '@/src/contexts/AuthContexts'
import { useTheme } from '@/src/contexts/ThemeContext'
import { supabase } from '@/src/lib/supabase'
import { Icon } from '@rneui/themed'
import { useRouter } from 'expo-router'
import { useEffect, useState } from 'react'
import { ActivityIndicator, Alert, ScrollView, Text, View } from 'react-native'

function Condition({ text, met, showDefault }) {
    const col = showDefault? '#aaaaaa' : met? '#1a9e00' : '#b50202'

    const defaultStyle = 'text-sm font-bold text-gray-400'
    const metStyle = 'text-sm font-bold '
    const unmetStyle = 'text-sm font-bold text-red-700'

    return (
        <View className="flex-row items-center gap-1 py-0.5 w-full">
            <Icon name={met? 'check-circle-outline' : 'radio-button-unchecked'} type="material" size={20} color={col}/>
            <Text style={{ color: col }}
                  className={showDefault? defaultStyle : (met? metStyle : unmetStyle)}>
                {text}
            </Text>
        </View>
    )
}

export default function ChangePasswordScreen() {

    const navigation = useRouter()
    const { user, userDataLoading } = useAuth()

    const { colors, textStyle, backgroundStyle, boxShadowStyle } = useTheme()

    const [loading, setLoading] = useState(false)

    const [newPassword, setNewPassword] = useState('')

    const [hasMinCharacters, setHasMinCharacters] = useState(false)
    const [hasLowercase, setHasLowercase] = useState(false)
    const [hasUppercase, setHasUppercase] = useState(false)
    const [hasNumber, setHasNumber] = useState(false)

    useEffect(() => {

        setHasMinCharacters(newPassword.length > 6)
        setHasUppercase(/[A-Z]/.test(newPassword))
        setHasLowercase(/[a-z]/.test(newPassword))
        setHasNumber(/[0-9]/.test(newPassword))

    }, [newPassword])

    const onSubmit = async () => {

        setLoading(true)
        const res = await supabase.auth.updateUser({
            password: newPassword
        })

        if (res.error) {
            Alert.alert('Password Change Failed', res.error.message)
        } else {
            Alert.alert('Password', 'Password updated successfully.', [
                {
                    text: 'Ok',
                    style: 'cancel',
                    onPress: () => navigation.back()
                }
            ])

        }

        setLoading(false)
        console.log(res)
    }

    if (userDataLoading) {
        return (
            <View style={backgroundStyle} className="flex-1">
                <Header title="Change Password" hasBack={true} useSafeArea={false} padding={4}/>
                <LoadingScreen loadingText="Loading User Data..."/>
            </View>
        )
    }

    return (
        <View style={backgroundStyle} className="flex-1">
            <Header title="Change Password" hasBack={true} useSafeArea={true} padding={4}/>

            <ScrollView showsVerticalScrollIndicator={false}>

                <View className="mx-4 mt-4 p-2 rounded-3xl" style={[{ backgroundColor: colors.card }, boxShadowStyle]}>
                    <View className="flex-row w-full p-2 items-start">
                        <View className="p-2 mt-2 rounded-lg" style={{ backgroundColor: colors.background + '88' }}>
                            <Icon name="lock" size={18} color={colors.text}/>
                        </View>
                        <View className="p-2 rounded-lg flex-1">
                            <Text style={textStyle} className="font-bold opacity-80">Enter new password</Text>
                            <Text style={textStyle} className="text-xs opacity-60 w-full py-2">Please enter your new
                                password below, your password should meet the following conditions:</Text>

                            <View className="pl-3 w-full">
                                <Condition text="At least 6 characters" met={hasMinCharacters}
                                           showDefault={newPassword.length === 0}/>
                                <Condition text="At least 1 lowercase character" met={hasLowercase}
                                           showDefault={newPassword.length === 0}/>
                                <Condition text="At least 1 uppercase character" met={hasUppercase}
                                           showDefault={newPassword.length === 0}/>
                                <Condition text="At least 1 number" met={hasNumber}
                                           showDefault={newPassword.length === 0}/>
                            </View>
                        </View>
                    </View>

                    <Input placeholder="Enter New Password..."
                           secureTextEntry={true}
                           onChangeText={text => setNewPassword(text)}
                           style={textStyle}/>

                </View>
                <LoadingButton buttonStyle="mx-4 mt-8"
                               text="Update Password"
                               onPress={onSubmit}
                               loading={loading}
                               color={colors.link}
                               active={hasLowercase && hasNumber && hasMinCharacters && hasUppercase}/>

            </ScrollView>

            {loading && (
                <View className="absolute top-0 left-0 w-full h-full justify-center items-center ">
                    <View className="absolute w-full h-full bg-black opacity-50"/>
                    <ActivityIndicator size="large"/>
                </View>
            )}
        </View>
    )
}