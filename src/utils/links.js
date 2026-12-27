import { info } from '@/src/constants'
import { Alert, Linking } from 'react-native'

const open = (url, title, message) => Linking.openURL(url).catch(() => Alert.alert(title, message))

// iPads and tablets often can't make calls, so show the number instead.
export const callRestaurant = () => open(`tel:${info.phone.replace(/\s/g, '')}`, 'Call us', `Our number is ${info.phone}.`)

export const emailRestaurant = subject =>
    open(`mailto:${info.email}?subject=${encodeURIComponent(subject)}`, 'Email us', `Our address is ${info.email}.`)

export const openLink = url => open(url, 'Something went wrong', 'We couldn\'t open that page.')
