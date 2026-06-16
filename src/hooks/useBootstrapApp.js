import { useEffect, useState } from 'react'
import ApiManager from '@/src/apiManager/apiManager'
import { get } from '@/src/storage'
import { save } from '@/src/storage'

export default function useAppBootstrap(pkg) {

    const [ready, setReady] = useState(false)
    const [error, setError] = useState(null)
    const [publishableKey, setPublishableKey] = useState('')

    const createMenu = (categories, items) => {

        const menu = {}

        categories.forEach(category => {
            menu[category.id] = category
            menu[category.id]['dishes'] = []
        })

        for (const item of items) {
            menu[item.category].dishes.push(item)
        }

        return menu
    }

    const checkAppData = async () => {

        const data_res = await ApiManager.getAppData()

        if (!data_res.success) {
            const error = data_res.error
            console.log(error, 'Error getting app data from server. Please try again later.')
            setError('Error getting app data from server. Please try again later.')
        }

        for (let item of data_res.data) {
            let savedData = await get(item.data)

            if (Number(savedData) !== Number(item.value)) {

                console.log(`Saved ${item.data} is outdated. Fetching new data...`)
                if (item.data === 'App Min Version') {
                    if (savedData === null || savedData !== pkg.version) {
                        await save(item.data, pkg.version)
                        savedData = pkg.version
                    }
                    if (Number(savedData) < Number(item.value)) {
                        console.log('App Version is outdated. Please update.')
                        setError('App Version is outdated. Please update.')
                    }
                } else if (item.data === 'Menu Version') {

                    const menuItems = await ApiManager.getMenuItems()
                    const menuCategories = await ApiManager.getMenuCategories()

                    if (!menuItems.success || !menuCategories.success) {
                        console.log('Error getting menu from server. Please try again later.', menuItems.error, menuCategories.error)
                        throw new Error('Error getting menu from server. Please try again later.')
                    }

                    const menu = createMenu(menuCategories.data, menuItems.data)

                    await save(item.data, item.value)
                    await save('Menu', menu)
                    await save('Menu Categories', menuCategories.data)

                } else if (item.data === 'Service Fee') {
                    await save(item.data, item.value)
                } else if (item.data === 'Delivery Fee') {
                    await save(item.data, item.value)
                } else if (item.data === 'Minimum Delivery') {
                    await save(item.data, item.value)
                }
            }
        }
    }

    useEffect(() => {
        async function bootstrap() {
            try {
                const stripeRes = await ApiManager.getStripeKeys()
                if (!stripeRes.success)
                    throw new Error('Stripe init failed')
                setPublishableKey(stripeRes.data.publishableKey)

                await checkAppData()
                setReady(true)
            } catch (e) {
                console.log(e)
                setError('Failed to connect to server. Please try again later.')
            }
        }

        bootstrap()
    }, [])

    return { ready, error, publishableKey }
}