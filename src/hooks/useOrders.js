import ApiManager from '@/src/apiManager/apiManager'
import { useAuth } from '@/src/contexts/AuthContexts'
import { isLive, newestFirst } from '@/src/utils/orders'
import { useFocusEffect } from 'expo-router'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { DeviceEventEmitter } from 'react-native'

const ORDERS_CHANGED = 'ordersChanged'

/** Tells any screen showing orders to fetch them again. */
export const notifyOrdersChanged = () => DeviceEventEmitter.emit(ORDERS_CHANGED)

/**
 * The signed-in customer's orders, newest first, and their addresses. Fetched each time the screen
 * comes into view, and when the restaurant updates an order. `live` and `previous` are null until
 * the first fetch is done.
 */
export default function useOrders() {

    const { user, userDataLoading } = useAuth()
    const customerId = user?.customer_id

    const [orders, setOrders] = useState(null)
    const [addresses, setAddresses] = useState([])
    const [failed, setFailed] = useState(false)
    const [refreshing, setRefreshing] = useState(false)

    const load = useCallback(async () => {
        if (!customerId) return
        try {
            const [ordersRes, addressesRes] = await Promise.all([
                ApiManager.getPreviousOrders(customerId), // all of them, whatever their status
                ApiManager.getCustomerAddress(customerId)
            ])
            if (!ordersRes.success) throw new Error(ordersRes.error)
            setOrders(ordersRes.data.sort(newestFirst))
            if (addressesRes.success) setAddresses(addressesRes.data)
            setFailed(false)
        } catch (err) {
            console.log('Failed to load orders', err)
            setFailed(true)
        }
    }, [customerId])

    // Don't keep showing someone's orders after they sign out.
    useEffect(() => {
        setOrders(null)
        setAddresses([])
        setFailed(false)
    }, [customerId])

    useFocusEffect(useCallback(() => { load() }, [load]))

    useEffect(() => {
        const subscription = DeviceEventEmitter.addListener(ORDERS_CHANGED, load)
        return () => subscription.remove()
    }, [load])

    const refresh = async () => {
        setRefreshing(true)
        await load()
        setRefreshing(false)
    }

    const [live, previous] = useMemo(() => orders?
        [orders.filter(isLive), orders.filter(order => !isLive(order))] : [null, null], [orders])

    return {
        isGuest: !userDataLoading && !customerId,
        live,
        previous,
        failed: failed && orders === null,
        addressOf: order => addresses.find(address => address.id === order.delivery_address),
        refresh,
        refreshing
    }
}
