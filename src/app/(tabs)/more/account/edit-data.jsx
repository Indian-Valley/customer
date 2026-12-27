import ApiManager from '@/src/apiManager/apiManager'
import Button from '@/src/components/ui/Button'
import Card from '@/src/components/ui/Card'
import Field from '@/src/components/ui/Field'
import Screen from '@/src/components/ui/Screen'
import { useAuth } from '@/src/contexts/AuthContexts'
import { showDialog } from '@/src/utils/dialog'
import { isValidPhone, normalisePhone } from '@/src/utils/phone'

import { useRouter } from 'expo-router'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import Toast from 'react-native-toast-message'

const tidyName = name => name.trim().replace(/\s+/g, ' ')

export default function EditDetailsScreen() {

    const router = useRouter()
    const { user, updateUserData } = useAuth()

    const saved = { first: user?.first_names ?? '', last: user?.last_name ?? '', phone: user?.tel ?? '' }

    const [values, setValues] = useState(saved)
    const [errors, setErrors] = useState({})
    const [saving, setSaving] = useState(false)

    const changed = Object.keys(saved).some(name => values[name] !== saved[name])

    const field = name => ({
        value: values[name],
        error: errors[name],
        onChangeText: text => {
            setValues(current => ({ ...current, [name]: text }))
            setErrors(current => ({ ...current, [name]: undefined }))
        }
    })

    const save = async () => {
        const first = tidyName(values.first), last = tidyName(values.last), phone = normalisePhone(values.phone)

        const problems = {}
        if (!/\p{L}/u.test(first)) problems.first = 'Enter your first name'
        if (!/\p{L}/u.test(last)) problems.last = 'Enter your last name'
        if (phone && !isValidPhone(phone)) problems.phone = 'Enter a UK phone number, or leave it empty'
        setErrors(problems)
        if (Object.keys(problems).length > 0) return

        setSaving(true)
        try {
            const res = await ApiManager.updateCustomerDetails(user.customer_id, { first_names: first, last_name: last, tel: phone })
            if (!res.success) throw new Error(res.error)
            updateUserData({ first_names: res.data.first_names, last_name: res.data.last_name, tel: res.data.tel })
            Toast.show({ type: 'success', text1: 'Details saved' })
            router.back()
        } catch (err) {
            console.log('Failed to save details', err)
            showDialog({ icon: 'alert-circle-outline', tone: 'danger', title: 'We couldn\'t save your changes', text: 'Please try again.' })
        } finally {
            setSaving(false)
        }
    }

    const back = () => {
        if (saving) return
        if (!changed) {
            router.back()
            return
        }
        showDialog({
            icon: 'account-edit-outline',
            title: 'Save your changes?',
            actions: [
                { title: 'Save', onPress: save },
                { title: 'Discard', variant: 'danger', onPress: () => router.back() },
                { title: 'Keep editing', variant: 'plain' }
            ]
        })
    }

    return (
        <Screen title="Personal details" hasBack backPress={back}>
            <Card>
                <View style={styles.form}>
                    <Field label="First name" autoComplete="given-name" textContentType="givenName" autoCapitalize="words" {...field('first')}/>
                    <Field label="Last name" autoComplete="family-name" textContentType="familyName" autoCapitalize="words" {...field('last')}/>
                    <Field label="Phone number" keyboardType="phone-pad" autoComplete="tel" textContentType="telephoneNumber" placeholder="07700 900123" {...field('phone')}/>
                    <Field label="Email" value={user?.email ?? ''} readOnly hint="Your email is what you log in with, so it can't be changed here."/>
                </View>
            </Card>
            <Button title="Save changes" disabled={!changed} loading={saving} onPress={save}/>
        </Screen>
    )
}

const styles = StyleSheet.create({
    form: { gap: 16 }
})
