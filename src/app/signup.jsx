import ApiManager from '@/src/apiManager/apiManager'
import AuthScreen from '@/src/components/auth/AuthScreen'
import PasswordRules from '@/src/components/auth/PasswordRules'
import Button from '@/src/components/ui/Button'
import Card from '@/src/components/ui/Card'
import Field from '@/src/components/ui/Field'
import { useAuth } from '@/src/contexts/AuthContexts'
import { supabase } from '@/src/lib/supabase'
import { authMessage } from '@/src/utils/authErrors'
import { showDialog } from '@/src/utils/dialog'
import { isGoodPassword } from '@/src/utils/password'
import { isValidPhone, normalisePhone } from '@/src/utils/phone'

import { useRouter } from 'expo-router'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

export default function SignUpScreen() {

    const router = useRouter()
    const { updateUserData, setUserDataLoading } = useAuth()

    const [values, setValues] = useState({ first: '', last: '', email: '', phone: '', password: '' })
    const [errors, setErrors] = useState({})
    const [busy, setBusy] = useState(false)

    const field = name => ({
        value: values[name],
        error: errors[name],
        onChangeText: text => {
            setValues(current => ({ ...current, [name]: text }))
            setErrors(current => ({ ...current, [name]: undefined }))
        }
    })

    const signUp = async () => {
        const firstName = values.first.trim(), lastName = values.last.trim(), email = values.email.trim()
        const phone = normalisePhone(values.phone)

        const problems = {}
        if (!firstName) problems.first = 'Enter your first name'
        if (!lastName) problems.last = 'Enter your last name'
        if (!/^\S+@\S+\.\S+$/.test(email)) problems.email = 'Enter your email address'
        // Phone is optional here (App Store guideline 5.1.1(v)); it's requested at checkout instead.
        if (phone && !isValidPhone(phone)) problems.phone = 'Enter a UK phone number, or leave it empty'
        if (!isGoodPassword(values.password)) problems.password = 'Your password needs everything below'
        setErrors(problems)
        if (Object.keys(problems).length > 0) return

        setBusy(true)
        setUserDataLoading(true)
        try {
            const { data, error } = await supabase.auth.signUp({
                email,
                password: values.password,
                options: { data: { first_names: firstName, last_name: lastName, phone } }
            })
            if (error) {
                console.log('Failed to sign up', error.code)
                setErrors({ [error.code === 'weak_password'? 'password' : 'email']: authMessage(error) })
                return
            }
            if (!data.session) {
                showDialog({ icon: 'email-check-outline', title: 'Check your email', text: 'Open the link we\'ve sent you, then log in.' })
                return
            }

            const res = await ApiManager.newUserSignup(data.session.user.id, email, firstName, lastName)
            if (res.error) throw new Error(res.error)

            let customer = res.data
            if (phone && !customer.tel) {
                const telRes = await ApiManager.updateCustomerDetails(customer.id, { tel: phone })
                if (telRes.success) customer = telRes.data
                else console.log('Failed to save the phone number', telRes.error)
            }

            // Keep the auth user's `id` (uuid) intact; the customer row's id goes in customer_id.
            const { id: customerId, ...customerFields } = customer
            updateUserData({ ...customerFields, customer_id: customerId })
        } catch (err) {
            // The account exists by now, so this can be picked up by logging in.
            console.log('Failed to set up the account', err)
            showDialog({
                icon: 'wifi-off',
                tone: 'danger',
                title: 'We couldn\'t finish setting up your account',
                text: 'Please check your connection, then try logging in.'
            })
        } finally {
            setUserDataLoading(false)
            setBusy(false)
        }
    }

    return (
        <AuthScreen title="Sign up"
                    heading="Create an account"
                    text="It's free, and you'll earn points on every order."
                    other={{ question: 'Already have an account?', title: 'Log in', onPress: () => router.dismissTo('/login') }}>
            <Card>
                <View style={styles.form}>
                    <View style={styles.names}>
                        <Field label="First name" autoCapitalize="words" autoComplete="given-name" textContentType="givenName" style={styles.name} {...field('first')}/>
                        <Field label="Last name" autoCapitalize="words" autoComplete="family-name" textContentType="familyName" style={styles.name} {...field('last')}/>
                    </View>
                    <Field label="Email" icon="email-outline" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" textContentType="username" {...field('email')}/>
                    <Field label="Phone number" optional icon="phone-outline" keyboardType="phone-pad" autoComplete="tel" textContentType="telephoneNumber" hint="So the restaurant can reach you about an order" {...field('phone')}/>
                    <Field label="Password" icon="lock-outline" autoCapitalize="none" autoComplete="new-password" textContentType="newPassword" secureTextEntry {...field('password')}/>
                    <PasswordRules password={values.password}/>
                </View>
            </Card>
            <Button title="Create account" loading={busy} onPress={signUp}/>
        </AuthScreen>
    )
}

const styles = StyleSheet.create({
    form: { gap: 16 },
    names: { flexDirection: 'row', gap: 12 },
    name: { flex: 1 }
})
