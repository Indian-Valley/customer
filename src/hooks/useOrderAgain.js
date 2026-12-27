import { addAllToCart, replaceCart, selectCartItems } from '@/src/slices/cartSlice'
import { repeatOrder } from '@/src/slices/orderDetailsSlice'
import { findOrderedItems, loadMenu } from '@/src/utils/menu'
import { kitchenNotes } from '@/src/utils/orders'
import { useRouter } from 'expo-router'
import { Alert } from 'react-native'
import { useStore } from 'react-redux'

const ids = items => items.map(item => item.id).sort().join()

/**
 * Opens the checkout with everything from an old order in the basket, at today's prices, and the
 * same choices already made. All that's left to do is place the order.
 */
export default function useOrderAgain() {

    const { getState, dispatch } = useStore()
    const router = useRouter()

    return async (order, address) => {
        const { items, missing } = findOrderedItems(await loadMenu(), order.items)

        if (items.length === 0) {
            Alert.alert('Order again', 'Sorry, these dishes aren\'t on the menu any more.')
            return
        }

        const checkOut = fillBasket => {
            dispatch(fillBasket(items))
            dispatch(repeatOrder({ ...order, notes: kitchenNotes(order, address) }))
            router.navigate('/checkout') // as in useCheckout

            if (missing.length > 0) {
                Alert.alert('Not everything is in your basket', `These aren't on the menu any more: ${missing.join(', ')}.`, [
                    { text: 'Back to the menu', onPress: () => router.dismissTo('/order') },
                    { text: 'OK', style: 'cancel' }
                ])
            }
        }

        const basket = selectCartItems(getState())

        if (basket.length === 0 || ids(basket) === ids(items)) {
            checkOut(replaceCart)
            return
        }

        Alert.alert('Your basket isn\'t empty', 'Do you want to add this order to it, or replace what\'s in there?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Add', onPress: () => checkOut(addAllToCart) },
            { text: 'Replace', onPress: () => checkOut(replaceCart) }
        ])
    }
}
