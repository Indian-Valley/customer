import AuthScreen from '@/src/components/auth/AuthScreen'
import SignInWithCode from '@/src/components/auth/SignInWithCode'
import Button from '@/src/components/ui/Button'
import Card from '@/src/components/ui/Card'
import Field from '@/src/components/ui/Field'
import Text from '@/src/components/ui/Text'
import { supabase } from '@/src/lib/supabase'
import { authMessage } from '@/src/utils/authErrors'

import { useRouter } from 'expo-router'
import { useRef, useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'

export default function LoginScreen() {

    const router = useRouter()

    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState()
    const [busy, setBusy] = useState(false)
    const [showCode, setShowCode] = useState(false)
    const passwordBox = useRef(null)

    const logIn = async () => {
        if (!email.trim() || !password) {
            setError('Enter your email and password')
            return
        }

        setBusy(true)
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
        // Once logged in, useAuthListener closes this screen.
        if (error) {
            setError(authMessage(error))
            setBusy(false)
        }
    }

    const type = setValue => text => {
        setValue(text)
        setError(undefined)
    }

    return (
        <AuthScreen title="Log in"
                    heading="Welcome back!"
                    text="Log in to order, track it, and use your points."
                    other={{ question: 'Don\'t have an account?', title: 'Sign up', onPress: () => router.dismissTo('/signup') }}>
            <Card>
                <View style={styles.form}>
                    <Field label="Email"
                           icon="email-outline"
                           value={email}
                           onChangeText={type(setEmail)}
                           keyboardType="email-address"
                           autoComplete="email"
                           textContentType="username"
                           autoCapitalize="none"
                           autoCorrect={false}
                           returnKeyType="next"
                           submitBehavior="submit"
                           onSubmitEditing={() => passwordBox.current?.focus()}/>
                    <Field label="Password"
                           icon="lock-outline"
                           ref={passwordBox}
                           value={password}
                           error={error}
                           onChangeText={type(setPassword)}
                           autoCapitalize="none"
                           autoComplete="password"
                           textContentType="password"
                           returnKeyType="go"
                           onSubmitEditing={logIn}
                           secureTextEntry/>
                    <Pressable onPress={() => setShowCode(true)} hitSlop={10} accessibilityRole="button" style={styles.forgot}>
                        <Text variant="label" tone="accent">Forgot your password?</Text>
                    </Pressable>
                </View>
            </Card>
            <Button title="Log in" loading={busy} onPress={logIn}/>

            <SignInWithCode visible={showCode} email={email} onClose={() => setShowCode(false)}/>
        </AuthScreen>
    )
}

const styles = StyleSheet.create({
    form: { gap: 16 },
    forgot: { alignSelf: 'flex-end' }
})
