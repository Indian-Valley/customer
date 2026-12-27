import Button from '@/src/components/ui/Button'
import Field from '@/src/components/ui/Field'
import Sheet from '@/src/components/ui/Sheet'
import Text from '@/src/components/ui/Text'
import { supabase } from '@/src/lib/supabase'
import { useEffect, useState } from 'react'

const RESEND_AFTER = 60 // seconds

/** For a forgotten password: logs in with a code sent by email. */
export default function SignInWithCode({ visible, email, onClose }) {
    return (
        <Sheet title="Log in with a code" maxWidth={460} visible={visible} onClose={onClose}>
            <CodeForm startingEmail={email}/>
        </Sheet>
    )
}

function CodeForm({ startingEmail }) {

    const [email, setEmail] = useState(startingEmail)
    const [code, setCode] = useState('')
    const [sentTo, setSentTo] = useState(null)
    const [wait, setWait] = useState(0)
    const [error, setError] = useState()
    const [busy, setBusy] = useState(false)

    useEffect(() => {
        if (wait === 0) return
        const timer = setTimeout(() => setWait(wait - 1), 1000)
        return () => clearTimeout(timer)
    }, [wait])

    const sendCode = async () => {
        const address = email.trim()
        if (!/^\S+@\S+\.\S+$/.test(address)) {
            setError('Enter your email address')
            return
        }

        setBusy(true)
        const { error } = await supabase.auth.signInWithOtp({ email: address, options: { shouldCreateUser: false } })
        setBusy(false)

        if (error) {
            console.log('Failed to send a code', error.code)
            setError(error.code === 'otp_disabled'? 'We couldn\'t find an account with this email' : 'We couldn\'t send a code. Please try again in a minute.')
            return
        }
        setError(undefined)
        setSentTo(address)
        setWait(RESEND_AFTER)
    }

    const logIn = async () => {
        setBusy(true)
        const { error } = await supabase.auth.verifyOtp({ email: sentTo, token: code.trim(), type: 'email' })
        // Once logged in, useAuthListener closes the login screen, and this with it.
        if (error) {
            setError('That code didn\'t work. Check it, or send a new one.')
            setBusy(false)
        }
    }

    if (!sentTo) return (<>
        <Text tone="muted">We'll email you a code to log in with. Then you can choose a new password under More, Account.</Text>
        <Field label="Email"
               icon="email-outline"
               value={email}
               error={error}
               onChangeText={text => {
                   setEmail(text)
                   setError(undefined)
               }}
               keyboardType="email-address"
               autoComplete="email"
               autoCapitalize="none"
               autoCorrect={false}/>
        <Button title="Send code" loading={busy} onPress={sendCode}/>
    </>)

    return (<>
        <Text tone="muted">We've sent a code to {sentTo}. It can take a minute to arrive.</Text>
        <Field label="Code"
               icon="numeric"
               value={code}
               error={error}
               onChangeText={text => {
                   setCode(text)
                   setError(undefined)
               }}
               keyboardType="number-pad"
               autoComplete="one-time-code"
               textContentType="oneTimeCode"/>
        <Button title="Log in" disabled={!code.trim()} loading={busy} onPress={logIn}/>
        <Button small variant="plain" title={wait > 0? `Send another code in ${wait}s` : 'Send another code'} disabled={wait > 0 || busy} onPress={sendCode}/>
    </>)
}
