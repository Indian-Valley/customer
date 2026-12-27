import ApiManager from '@/src/apiManager/apiManager'
import APIMethods from '@/src/apiManager/apiMethods'
import { notifyOrdersChanged } from '@/src/hooks/useOrders'
import { useEffect, useRef } from 'react'
import { showOrderStatusToast, showPostToast } from '@/src/utils/toastHelper'

// Posts sent to all customers from the staff app.
const POST_TYPES = ['PROMO', 'ANNOUNCEMENT', 'MENU_UPDATE', 'EVENT']

const MAX_RETRY_DELAY_MS = 30_000

export default function useCustomerSSE(user) {
    const eventSourceRef = useRef(null)

    const customerId = user?.customer_id

    useEffect(() => {
        // Guests have no orders to track. Also wait until the customer profile has loaded,
        // otherwise we'd subscribe to /events/customer/undefined.
        if (!customerId) return

        let cancelled = false
        let retryTimer = null
        let retryDelay = 2_000

        // The stream authenticates with the access token when it connects, and SSE can't change
        // headers afterwards. So on any error (dropped connection, or a 401 once the token has
        // expired) we close it and reconnect with a fresh token, backing off up to 30s.
        const connect = async () => {
            const token = await APIMethods.getAccessToken()
            if (cancelled) return
            if (!token) return scheduleReconnect()

            const es = ApiManager.events(customerId, token)
            eventSourceRef.current = es

            es.addEventListener('open', () => {
                retryDelay = 2_000
            })

            es.addEventListener('message', (event) => {
                try {
                    const data = JSON.parse(event.data)
                    if (data.type === 'ORDER_STATUS_UPDATE') {
                        showOrderStatusToast(data.message)
                        notifyOrdersChanged()
                    }

                    if (POST_TYPES.includes(data.type)) {
                        showPostToast(data.title, data.message)
                    }

                } catch (err) {
                    console.error('Failed to parse SSE data', err)
                }
            })

            es.addEventListener('error', (err) => {
                console.log('SSE error, reconnecting', err?.xhrStatus ?? err?.message ?? err)
                es.removeAllEventListeners()
                es.close()
                scheduleReconnect()
            })
        }

        const scheduleReconnect = () => {
            if (cancelled) return
            clearTimeout(retryTimer)
            retryTimer = setTimeout(connect, retryDelay)
            retryDelay = Math.min(retryDelay * 2, MAX_RETRY_DELAY_MS)
        }

        connect()

        return () => {
            cancelled = true
            clearTimeout(retryTimer)
            eventSourceRef.current?.removeAllEventListeners()
            eventSourceRef.current?.close()
            eventSourceRef.current = null
        }
    }, [customerId])

    return null
}
