import { orderStatus } from '@/src/utils/orders'
import Toast from 'react-native-toast-message'

export const showOrderStatusToast = status => Toast.show({
    type: 'success',
    text1: 'Order update',
    text2: orderStatus(status).message,
    visibilityTime: 4000,
    props: { icon: orderStatus(status).icon }
})

export const showPostToast = (title, message) => Toast.show({
    type: 'success',
    text1: title,
    text2: message,
    visibilityTime: 6000,
    props: { icon: 'bullhorn-outline' }
})
