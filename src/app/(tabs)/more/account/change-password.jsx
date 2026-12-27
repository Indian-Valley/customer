import PasswordRules from '@/src/components/auth/PasswordRules'
import Button from '@/src/components/ui/Button'
import Card from '@/src/components/ui/Card'
import Field from '@/src/components/ui/Field'
import Screen from '@/src/components/ui/Screen'
import { supabase } from '@/src/lib/supabase'
import { authMessage } from '@/src/utils/authErrors'
import { isGoodPassword } from '@/src/utils/password'

import { useRouter } from 'expo-router'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import Toast from 'react-native-toast-message'

export default function ChangePasswordScreen() {

    const router = useRouter()
    const [password, setPassword] = useState('')
    const [error, setError] = useState()
    const [saving, setSaving] = useState(false)

    const save = async () => {
        setSaving(true)
        const res = await supabase.auth.updateUser({ password })
        setSaving(false)
        if (res.error) {
            setError(authMessage(res.error))
            return
        }
        Toast.show({ type: 'success', text1: 'Password changed', text2: 'Use your new one next time you log in.' })
        router.back()
    }

    return (
        <Screen title="Change password" hasBack>
            <Card>
                <View style={styles.form}>
                    <Field label="New password"
                           icon="lock-outline"
                           value={password}
                           error={error}
                           onChangeText={text => {
                               setPassword(text)
                               setError(undefined)
                           }}
                           autoCapitalize="none"
                           autoComplete="new-password"
                           textContentType="newPassword"
                           secureTextEntry/>
                    <PasswordRules password={password}/>
                </View>
            </Card>
            <Button title="Change password" disabled={!isGoodPassword(password)} loading={saving} onPress={save}/>
        </Screen>
    )
}

const styles = StyleSheet.create({
    form: { gap: 16 }
})
