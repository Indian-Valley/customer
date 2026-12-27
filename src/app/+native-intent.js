import { PAYMENT_RETURN_URL } from '@/src/constants'

/** Picks the page a link into the app opens. */
export function redirectSystemPath({ path, initial }) {
    // Banks use this link to send customers back after approving a payment. Checkout tells Stripe
    // about it, and they should stay on the page they were on.
    if (path.startsWith(PAYMENT_RETURN_URL)) return initial? '/' : null
    return path
}
