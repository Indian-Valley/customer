import apiManager from '@/src/apiManager/apiManager'
import { useEffect, useRef } from 'react'
import showOrderStatusToast from '@/src/utils/toastHelper'

export default function useCustomerSSE(user) {
    const eventSourceRef = useRef(null)

    const customerId = user?.customer_id

    useEffect(() => {
        // Guests have no orders to track. Also wait until the customer profile has loaded,
        // otherwise we'd subscribe to /events/customer/undefined.
        if (!customerId) return

        const es = apiManager.events(customerId)

        eventSourceRef.current = es

        es.addEventListener('message', (event) => {
            console.log(`new message: ${JSON.stringify(event)}`)

            try {
                const data = JSON.parse(event.data)
                if (data.type === 'ORDER_STATUS_UPDATE') {
                    showOrderStatusToast(data.message)
                }

                if (data.type === 'PROMO') {

                }

            } catch (err) {
                console.error('Failed to parse SSE data', err)
            }
        })

        es.addEventListener('error', (err) => {
            console.error('SSE error', err)
        })

        return () => {
            es.close()
        }
    }, [customerId])

    return null
}