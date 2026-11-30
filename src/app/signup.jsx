import ApiManager from '@/src/apiManager/apiManager'
import Header from '../components/ui/Header/Header'
import Input from '../components/ui/Input'
import LoadingButton from '../components/ui/LoadingButton'
import { useAuth } from '@/src/contexts/AuthContexts'
import { useTheme } from '@/src/contexts/ThemeContext'
import { supabase } from '@/src/lib/supabase'
import { isValidPhone, normalisePhone } from '@/src/utils/phone'

import { Icon } from '@rneui/themed'
import { useRouter } from 'expo-router'
import { useEffect, useRef, useState } from 'react'
import { Alert, Pressable, ScrollView, Text, View } from 'react-native'


function Condition({ text, met, showDefault }) {
    const col = showDefault? '#aaaaaa' : met? '#1a9e00' : '#b50202'

    const defaultStyle = 'text-sm font-bold text-gray-400'
    const metStyle = 'text-sm font-bold '
    const unmetStyle = 'text-sm font-bold text-red-900'

    return (
        <View className="flex-row items-center gap-1 py-0.5 w-full">
            <Icon name={met? 'check-circle-outline' : 'radio-button-unchecked'} type="material" size={16} color={col}/>
            <Text style={{ color: col }}
                  className={showDefault? defaultStyle : (met? metStyle : unmetStyle)}>{text}</Text>
        </View>
    )
}

export default function SignUpScreen() {

    const { colors, textStyle, boxShadowSmallStyle, backgroundStyle } = useTheme()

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
        let phone = normalisePhone(phoneRef.current)

        if (email === '' || newPassword === '' || firstName === '' || lastName === '') {
            Alert.alert('Sign up', 'Please enter all the required fields')
            return
        }

        // Phone is optional here (App Store guideline 5.1.1(v)); it's requested at checkout instead.
        if (phone !== '' && !isValidPhone(phone)) {
            Alert.alert('Sign up', 'Please enter a valid UK phone number, or leave it blank')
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

            let customer = res.data
            if (phone !== '' && !customer.tel) {
                const telRes = await ApiManager.updateCustomerDetails(customer.id, { tel: phone })
                if (telRes.success) customer = telRes.data
                else console.log('Error saving phone number', telRes.error)
            }

            // Keep the auth user's `id` (uuid) intact; the customer row's id goes in customer_id.
            const { id: customerId, ...customerFields } = customer
            updateUserData({ ...customerFields, customer_id: customerId })
            setUserDataLoading(false)
        }
        setIsLoading(false)

    }

    return (
        <View style={backgroundStyle} className="flex-1">
            <Header title="Sign Up" hasBack={true}/>

            <ScrollView className="p-4">

                    <View className="mx-2 mt-4 p-4 rounded-3xl"
                          style={[{ backgroundColor: colors.card }, boxShadowSmallStyle]}>
                        <View className="flex-row w-full items-start">
                            <View className="p-2 rounded-lg" style={{ backgroundColor: colors.background + 'aa' }}>
                                <Icon name="passport" type='material-community' size={18} color={colors.text}/>
                            </View>
                            <View className="px-3 rounded-lg flex-1">
                                <Text style={textStyle} className="font-bold opacity-80">Your Details</Text>
                                <Text style={textStyle} className="text-xs opacity-60 w-full py-2">Please fill in the fields below so that we can contact you about your order</Text>
                            </View>
                        </View>

                        <Input icon={<Icon name="account-circle" type='material' size={26} color={colors.text}/>}
                               placeholder="First name"
                               onChangeText={val => firstNameRef.current = val}
                               autoCapitalize="words"
                               autoComplete="given-name" clearButtonMode="while-editing"/>
                        <Input icon={<Icon name="person" size={26} color={colors.text}/>}
                               placeholder="Last name"
                               onChangeText={val => lastNameRef.current = val}
                               autoCapitalize="words"
                               autoComplete="family-name"/>
                        <Input icon={<Icon name="mail" size={26} color={colors.text}/>}
                               placeholder="Email"
                               onChangeText={val => emailRef.current = val}
                               keyboardType="email-address"
                               autoCapitalize="none"
                               autoComplete="email"/>
                        <Input icon={<Icon name="phone" size={26} color={colors.text}/>}
                               placeholder="Mobile number (optional)"
                               onChangeText={val => phoneRef.current = val}
                               keyboardType="number-pad"
                               autoComplete="tel"/>
                    </View>

                    <View className="mx-2 mt-4 p-2 rounded-3xl"
                          style={[{ backgroundColor: colors.card }, boxShadowSmallStyle]}>
                        <View className="flex-row w-full p-2 items-start">
                            <View className="p-2 mt-2 rounded-lg"
                                  style={{ backgroundColor: colors.background + 'aa' }}>
                                <Icon name="lock" size={18} color={colors.text}/>
                            </View>
                            <View className="p-2 rounded-lg flex-1">
                                <Text style={textStyle} className="font-bold opacity-80">Password</Text>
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
                               placeholder="Password"
                               onChangeText={val => setNewPassword(val)}
                               autoCapitalize="none"
                               autoComplete="new-password"
                               textContentType={'newPassword'}
                               secureTextEntry={true} blurOnSubmit={false}/>
                    </View>

                <View className="mt-6 mx-2">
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