import ApiManager from '@/src/apiManager/apiManager'
import { get, save } from '@/src/storage'
import { useCallback, useEffect, useState } from 'react'

const pkg = require('@/package.json')

// Kept on the device as they come, for the pages that need them.
const SAVED_VALUES = ['Service Fee', 'Delivery Fee', 'Minimum Delivery']

/** Downloads the menu if the restaurant has changed it since last time. */
const updateMenu = async version => {
    if (Number(await get('Menu Version')) === Number(version)) return

    const [categories, dishes] = await Promise.all([ApiManager.getMenuCategories(), ApiManager.getMenuItems()])
    if (!categories.success || !dishes.success) throw new Error('Failed to get the menu')

    const menu = Object.fromEntries(categories.data.map(category => [category.id, { ...category, dishes: [] }]))
    dishes.data.forEach(dish => menu[dish.category].dishes.push(dish))

    await save('Menu', menu)
    await save('Menu Version', version)
}

/**
 * Gets what the app needs from the server before it can open. There's no `publishableKey` until
 * that's done, and `problem` is 'connection' or 'outdated' if it can't be.
 */
export default function useAppBootstrap() {

    const [publishableKey, setPublishableKey] = useState(null)
    const [problem, setProblem] = useState(null)

    const start = useCallback(async () => {
        setProblem(null)
        try {
            const [stripe, appData] = await Promise.all([ApiManager.getStripeKeys(), ApiManager.getAppData()])
            if (!stripe.success || !appData.success) throw new Error(stripe.error ?? appData.error)

            const values = Object.fromEntries(appData.data.map(({ data, value }) => [data, value]))
            if (Number(pkg.version) < Number(values['App Min Version'])) {
                setProblem('outdated')
                return
            }

            await updateMenu(values['Menu Version'])
            await Promise.all(SAVED_VALUES.map(name => save(name, values[name])))
            await save('Stripe Key', stripe.data.publishableKey)
            setPublishableKey(stripe.data.publishableKey)
        } catch (err) {
            console.log('Failed to start', err)
            setProblem('connection')
        }
    }, [])

    useEffect(() => { start() }, [start])

    return { publishableKey, problem, retry: start }
}
