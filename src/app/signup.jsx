import ApiManager from '@/src/apiManager/apiManager'
import Header from '@/src/components/Header'
import Input from '@/src/components/Input'
import LoadingButton from '@/src/components/LoadingButton'
import { useAuth } from '@/src/contexts/AuthContexts'
import { useTheme } from '@/src/contexts/ThemeContext'
import { supabase } from '@/src/lib/supabase'

import { Icon } from '@rneui/themed'
import { useRouter } from 'expo-router'
import { useEffect, useRef, useState } from 'react'
import { Alert, Pressable, ScrollView, Text, View } from 'react-native'


function Condition({ text, met, showDefault }) {
    const col = showDefault? '#aaaaaa' : met? '#1a9e00' : '#b50202'

    const defaultStyle = 'text-sm font-bold text-gray-400'
    const metStyle = 'text-sm font-bold '
    const unmetStyle = 'text-sm font-bold text-red-700'

    return (
        <View className="flex-row items-center gap-1 py-0.5 w-full">
            <Icon name={met? 'check-circle-outline' : 'radio-button-unchecked'} type="material" size={20} color={col}/>
            <Text style={{ color: col }}
                  className={showDefault? defaultStyle : (met? metStyle : unmetStyle)}>{text}</Text>
        </View>
    )
}

export default function SignUpScreen() {

    const { colors, textStyle, shadowStyle, backgroundStyle } = useTheme()

    const firstNameRef = useRef('')
    const lastNameRef = useRef('')
    const emailRef = useRef('')
    const phoneRef = useRef('')

    const [isLoading, setIsLoading] = useState(false)

    const navigation = useRouter()
    const { updateUserData, setUserDataLoading } = useAuth()
    const router = useRouter()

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

    const handleSignUp = async () => {
        let firstName = firstNameRef.current.trim()
        let lastName = lastNameRef.current.trim()
        let email = emailRef.current.trim()
        let phone = phoneRef.current.trim()

        if (email === '' || newPassword === '' || firstName === '' ||
            lastName === '' || phone === '') {
            Alert.alert('Sign up', 'Please enter all the required fields')
            return
        }

        if (!hasLowercase || !hasUppercase || !hasNumber || !hasMinCharacters) {
            Alert.alert('Sign up', 'Password does not meet condtions!')
            return
        }

        setIsLoading(true)
        setUserDataLoading(true)

        const { data, error } = await supabase.auth.signUp({
            email: email,
            password: newPassword,
            options: {
                data: {
                    first_names: firstName,
                    last_name: lastName,
                    phone: phone
                }
            }
        })

        if (error) {
            Alert.alert('Sign up', error.message)
            console.log('Error', error)

            setIsLoading(false)
            setUserDataLoading(false)
            return
        } else {
            console.log('Successfully created user', 'data: ', data)
        }

        const res = await ApiManager.newUserSignup(data.session.user.id, email, firstName, lastName)

        if (res.error) {
            Alert.alert('Error signing up', res.error)
            console.log('Error', res.fullError)
        } else {

            console.log('Successfully created stripe customer account')
            console.log('Fetched User Data', res.data)

            if (res) {
                updateUserData({ ...res.data, customer_id: res.data.id })
            }
            setUserDataLoading(false)
        }
        setIsLoading(false)

    }

    return (
        <View style={backgroundStyle} className="flex-1">
            <Header title="Sign Up" hasBack={true}/>

            <ScrollView className="p-6">
                <View>
                    <Text style={textStyle} className="text-3xl font-extrabold">Let's</Text>
                    <Text style={textStyle} className="text-3xl font-extrabold">Get Started</Text>
                </View>

                <View className="pt-4">
                    <Text style={textStyle} className="text-sm py-1">
                        Please fill in your details to create an account.
                    </Text>

                    <Input icon={<Icon name="person" size={26} color={colors.text}/>}
                           placeholder="Please enter your first name"
                           onChangeText={val => firstNameRef.current = val}
                           autoCapitalize="words"
                           autoComplete="given-name" clearButtonMode="while-editing"/>
                    <Input icon={<Icon name="person" size={26} color={colors.text}/>}
                           placeholder="Please enter your last name"
                           onChangeText={val => lastNameRef.current = val}
                           autoCapitalize="words"
                           autoComplete="family-name"/>

                    <View className="mx-2 mt-4 p-2 rounded-3xl" style={{ backgroundColor: colors.card }}>
                        <View className="flex-row w-full p-2 items-start">
                            <View className="p-2 mt-2 rounded-lg" style={{ backgroundColor: colors.background + '88' }}>
                                <Icon name="person" size={18} color={colors.text}/>
                            </View>
                            <View className="px-2 pt-2 rounded-lg flex-1">
                                <Text style={textStyle} className="font-bold opacity-80">Enter contact details</Text>
                                <Text style={textStyle} className="text-xs opacity-60 w-full py-2">Please enter your
                                    details below so that we can contact you about your order</Text>
                            </View>
                        </View>
                        <Input icon={<Icon name="mail" size={26} color={colors.text}/>}
                               placeholder="Please enter your email"
                               onChangeText={val => emailRef.current = val}
                               keyboardType="email-address"
                               autoCapitalize="none"
                               autoComplete="email"/>
                        <Input icon={<Icon name="phone" size={26} color={colors.text}/>}
                               placeholder="Please enter a mobile number"
                               onChangeText={val => phoneRef.current = val}
                               keyboardType="number-pad"
                               autoComplete="tel"/>

                    </View>
                    <View className="mx-2 mt-4 p-2 rounded-3xl" style={{ backgroundColor: colors.card }}>
                        <View className="flex-row w-full p-2 items-start">
                            <View className="p-2 mt-2 rounded-lg"
                                  style={{ backgroundColor: colors.background + '88' }}>
                                <Icon name="lock" size={18} color={colors.text}/>
                            </View>
                            <View className="p-2 rounded-lg flex-1">
                                <Text style={textStyle} className="font-bold opacity-80">Enter new password</Text>
                                <Text style={textStyle} className="text-xs opacity-60 w-full py-2">Please enter your
                                    new password below, your password should meet the following conditions:</Text>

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

                        <Input icon={<Icon name="password" size={26} color={colors.text}/>}
                               placeholder="Please enter a password"
                               onChangeText={val => setNewPassword(val)}
                               autoCapitalize="none"
                               autoComplete="new-password"
                               textContentType={'newPassword'}
                               secureTextEntry={true} blurOnSubmit={false}/>
                    </View>
                </View>

                <View className="mt-16">
                    <LoadingButton text="Sign Up"
                                   loading={isLoading}
                                   onPress={handleSignUp}/>

                </View>

                <View className="flex-row items-center justify-center gap-1 pb-8">
                    <Text style={textStyle}>
                        Already have an account?
                    </Text>
                    <Pressable onPress={() => navigation.dismissTo('/login')}>
                        <Text style={{ color: colors.link }} className="font-semibold m-1">Login</Text>
                    </Pressable>
                </View>

                <View className="h-72"/>
            </ScrollView>
        </View>
    )

}