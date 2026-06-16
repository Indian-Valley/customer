import apiManager from '@/src/apiManager/apiManager'
import { useEffect, useRef } from 'react'
import showOrderStatusToast from '@/src/utils/toastHelper'

export default function useCustomerSSE(user) {
    const eventSourceRef = useRef(null)

    useEffect(() => {
        if (!user) return;

        const es = apiManager.events(user.customer_id)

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
    }, [user])

    return null
}