import { get } from '@/src/storage'
import { googlePayTestMode } from '@/src/utils/paymentSheet'
import { isPlatformPaySupported } from '@stripe/stripe-react-native'
import { useEffect, useState } from 'react'
import { Platform } from 'react-native'

// With a space that keeps the two words on one line.
const WALLET = Platform.OS === 'ios'? 'Apple\u00a0Pay' : 'Google\u00a0Pay'

/** 'Apple Pay' or 'Google Pay' if the customer can pay with it on this device, otherwise null. */
export default function useWallet() {

    const [supported, setSupported] = useState(false)

    useEffect(() => {
        const check = async () => {
            const testEnv = googlePayTestMode(await get('Stripe Key'))
            // Without a card in it, Stripe's payment pop-up leaves Google Pay out.
            setSupported(await isPlatformPaySupported({ googlePay: { testEnv, existingPaymentMethodRequired: true } }))
        }
        check().catch(err => console.log(`Failed to check for ${WALLET}`, err))
    }, [])

    return supported? WALLET : null
}
