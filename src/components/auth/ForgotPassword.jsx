import CustomModal from '@/src/components/common/CustomModal'
import Input from '@/src/components/ui/Input'
import { useTheme } from '@/src/contexts/ThemeContext'
import { supabase } from '@/src/lib/supabase'
import { Icon } from '@rneui/themed'
import { useRouter } from 'expo-router'
import { useEffect, useRef, useState } from 'react'
import { Alert, Text, TouchableOpacity, View } from 'react-native'
import LoadingButton from '../ui/LoadingButton'


export default function ForgotPassword({ showModal, setShowModal }) {

    // const user = useUser()
    const { colors, textStyle } = useTheme()

    const emailRef = useRef('')
    const codeRef = useRef('')

    const navigation = useRouter()

    const [loginLoading, setLoginLoading] = useState(false)
    const [otpSent, setOtpSent] = useState(false)

    const [resendOtpCount, setResendOtpCount] = useState(0)

    useEffect(() => {
        if (resendOtpCount > 0) {
            setTimeout(() => {
                setResendOtpCount(resendOtpCount - 1)
            }, 1000)
        }
    }, [resendOtpCount])

    const loginPressed = async () => {
        setLoginLoading(true)

        const { data, error } = await supabase.auth.verifyOtp({
            email: emailRef.current.trim(),
            token: codeRef.current.trim(),
            type: 'email'
        })

        if (error) {
            console.error(error)
            Alert.alert('Error', error.message)
            setOtpSent(false)
            setLoginLoading(false)

        } else {
            // Alert.alert("Success", "You are now logged in.")
            console.log(data.session)
        }

    }

    const getCodePressed = async () => {

        const email = emailRef.current.trim()

        if (!email || email === '' || /[a-zA-Z0-9\-.]+@[a-zA-Z0-9\-.]+/.test(email) === false) {
            Alert.alert('Error', 'Please enter a valid email address')
            return
        }

        setLoginLoading(true)
        const { data, error } = await supabase.auth.signInWithOtp({
            email: emailRef.current.trim(),
            options: {
                shouldCreateUser: false
            }
        })

        if (error) {
            console.log(error.code)
            if (error.code === 'otp_disabled') {
                Alert.alert('Error', 'Couldn\'t find an account with this email!')
            } else {
                Alert.alert('Error', 'Couldn\'t send OTP code')
            }
        } else {
            Alert.alert('Success', 'Please check your email for a OTP code.')
            setOtpSent(true)
            setResendOtpCount(60)
        }
        setLoginLoading(false)
    }

    return (
        <CustomModal title="Sign in with OTP" showModal={showModal} setShowModal={setShowModal}>
            <View className="p-4">
                <Text style={textStyle} className="my-2">
                    Please enter your email to receive an OTP code.
                </Text>

                <Text style={textStyle} className="text-xs px-2 pb-4 opacity-80">
                    Once logged in, you can reset your password from the Settings page.
                </Text>

                <Input icon={<Icon name="email" type="material" size={26} color={colors.text}/>}
                       placeholder="Please enter your email."
                       onChangeText={val => emailRef.current = val}
                       autoCapitalize="none"
                       style={textStyle}
                       autoComplete="email"
                       keyboardType="email-address"
                       clearButtonMode="always"/>

                {otpSent? (<>
                    <Input icon={<Icon name="pin" type="material" size={26} color={colors.text}/>}
                           className="py-4 items-center ml-2 mr-0 flex-1"
                           placeholder="Please enter your OTP code."
                           onChangeText={val => codeRef.current = val}
                           autoComplete="one-time-code"
                           keyboardType="number-pad"
                           autoCapitalize="none"
                           clearButtonMode="always"
                           style={textStyle}/>

                    {resendOtpCount > 0? (
                        <Text style={textStyle} className="text-right mb-4">
                            Resend OTP in <Text className="font-bold">{resendOtpCount} seconds</Text>
                        </Text>
                    ) : (
                         <TouchableOpacity onPress={getCodePressed}>
                             <Text style={{ color: colors.link }} className="text-right mb-4 p-1 font-extrabold">
                                 Resend OTP
                             </Text>
                         </TouchableOpacity>
                     )}
                    <LoadingButton text="Log in"
                                   loading={loginLoading}
                                   onPress={loginPressed}/>
                </>) : (
                     <LoadingButton text="Get Code"
                                    buttonStyle="mx-2 mt-4"
                                    loading={loginLoading}
                                    onPress={getCodePressed}/>
                 )}
            </View>
            {(loginLoading) && (
                <View style={{ opacity: 0.6 }} className="w-full h-full bg-black absolute z-50 top-0 left-0"/>
            )}
        </CustomModal>
    )
}
