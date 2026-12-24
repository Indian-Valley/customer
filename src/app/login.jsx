import ForgotPassword from '@/src/components/auth/ForgotPassword'
import Header from '../components/ui/Header/Header'
import Input from '../components/ui/Input'
import LoadingButton from '../components/ui/LoadingButton'
import { useTheme } from '@/src/contexts/ThemeContext'
import { supabase } from '@/src/lib/supabase'
import { Icon } from '@rneui/themed'
import { useRouter } from 'expo-router'
import { useRef, useState } from 'react'

import { Alert, Pressable, ScrollView, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'


export default function LoginScreen() {
    const { colors, textStyle, backgroundStyle, insetShadowStyle, boxShadowSmallStyle } = useTheme()

    const insets = useSafeAreaInsets()

    const emailRef = useRef('')
    const passwordRef = useRef('')

    const [isLoading, setIsLoading] = useState(false)

    const navigation = useRouter()

    const [showModal, setShowModal] = useState(false)

    const handleLogin = async () => {
        let email = emailRef.current.trim()

        if (email === '' || passwordRef.current === '') {
            Alert.alert('Login', 'Please fill all the fields!')
            return
        }

        setIsLoading(true)
        const { data, error } = await supabase.auth.signInWithPassword({
            email: email,
            password: passwordRef.current
        })


        if (error) {
            Alert.alert('Login', error.message)
            console.log('Error', error)
            setIsLoading(false)

        } else {
            console.log('Success', 'Logged in!')
        }
    }

    return (
        <View style={backgroundStyle} className="flex-1">
            <Header title="Login" hasBack={true}/>
            <ScrollView className="p-6">

                <View className="mx-2 mt-4 p-2 rounded-3xl"
                      style={[{ backgroundColor: colors.card }, boxShadowSmallStyle]}>

                    <View className="p-5">
                        <Text style={textStyle} className="text-3xl font-extrabold">Welcome back!</Text>

                        <Text style={textStyle} className="text-xs opacity-60 w-full pt-2">
                            Please enter your login details below to continue.
                        </Text>
                    </View>

                    <Input icon={<Icon name="mail" size={26} color={colors.text}/>}
                           placeholder="Please enter your email."
                           onChangeText={val => emailRef.current = val}
                           keyboardType="email-address"
                           autoComplete="email"
                           autoCapitalize="none"
                           clearButtonMode="always"/>
                    <Input icon={<Icon name="password" size={26} color={colors.text}/>}
                           placeholder="Please enter your password."
                           onChangeText={val => passwordRef.current = val}
                           autoCapitalize="none"
                           autoComplete="password"
                           clearButtonMode="always"
                           secureTextEntry/>

                    <Pressable className='pt-2'
                               style={({ pressed }) => [{ opacity: pressed? 0.5 : 1.0 }]}
                               onPress={() => setShowModal(true)}>
                        <Text style={{ color: colors.link }}
                              className="text-right font-semibold pr-4 pb-4 -m-1">
                            Forgot password?
                        </Text>
                    </Pressable>

                </View>
                <View className="mt-6 mx-1">
                    <LoadingButton text="Login"
                                   loading={isLoading}
                                   onPress={handleLogin}/>
                </View>

            </ScrollView>

            <View className="mt-auto px-4" style={{ paddingBottom: insets.bottom }}>

                <View className="flex-row items-center justify-center pb-4">
                    <Text style={{ color: colors.text }}>
                        Don't have an account?
                    </Text>
                    <Pressable style={({ pressed }) => [{ opacity: pressed? 0.5 : 1.0 }]}
                               onPress={() => navigation.dismissTo('/signup')}>
                        <Text style={{ color: colors.link }} className="font-semibold m-1">Sign up</Text>
                    </Pressable>
                </View>
            </View>


            {(isLoading) && (
                <View style={{ opacity: 0.6 }} className="w-full h-full bg-black absolute z-50 top-0 left-0"/>
            )}

            <ForgotPassword showModal={showModal} setShowModal={setShowModal} />
        </View>
    )

}