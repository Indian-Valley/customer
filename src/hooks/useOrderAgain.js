import { addAllToCart, replaceCart, selectCartItems } from '@/src/slices/cartSlice'
import { repeatOrder } from '@/src/slices/orderDetailsSlice'
import { CANCEL, showDialog } from '@/src/utils/dialog'
import { findOrderedItems, loadMenu } from '@/src/utils/menu'
import { kitchenNotes } from '@/src/utils/orders'
import { useRouter } from 'expo-router'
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
            showDialog({ icon: 'silverware-fork-knife', title: 'These dishes have gone', text: 'Sorry, nothing in this order is on the menu any more.' })
            return
        }

        const checkOut = fillBasket => {
            dispatch(fillBasket(items))
            dispatch(repeatOrder({ ...order, notes: kitchenNotes(order, address) }))
            router.navigate('/checkout') // as in useCheckout

            if (missing.length > 0) {
                showDialog({
                    icon: 'basket-remove-outline',
                    tone: 'gold',
                    title: 'Not everything is in your basket',
                    text: `These aren't on the menu any more: ${missing.join(', ')}.`,
                    actions: [
                        { title: 'OK' },
                        { title: 'Back to the menu', variant: 'soft', onPress: () => router.dismissTo('/order') }
                    ]
                })
            }
        }

        const basket = selectCartItems(getState())

        if (basket.length === 0 || ids(basket) === ids(items)) {
            checkOut(replaceCart)
            return
        }

        showDialog({
            icon: 'basket-outline',
            title: 'Your basket isn\'t empty',
            text: 'Do you want to add this order to it, or replace what\'s in there?',
            actions: [
                { title: 'Add to basket', onPress: () => checkOut(addAllToCart) },
                { title: 'Replace basket', variant: 'soft', onPress: () => checkOut(replaceCart) },
                CANCEL
            ]
        })
    }
}
