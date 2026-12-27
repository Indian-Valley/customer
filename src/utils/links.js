import { info } from '@/src/constants'
import { showDialog } from '@/src/utils/dialog'
import { Linking } from 'react-native'

const open = (url, problem) => Linking.openURL(url).catch(() => showDialog(problem))

// iPads and tablets often can't make calls, so show the number instead.
export const callRestaurant = () =>
    open(`tel:${info.phone.replace(/\s/g, '')}`, { icon: 'phone-outline', title: 'Call us', text: `Our number is ${info.phone}.` })

export const emailRestaurant = subject =>
    open(`mailto:${info.email}?subject=${encodeURIComponent(subject)}`, { icon: 'email-outline', title: 'Email us', text: `Our address is ${info.email}.` })

export const openLink = url =>
    open(url, { icon: 'alert-circle-outline', tone: 'danger', title: 'Something went wrong', text: 'We couldn\'t open that page.' })
