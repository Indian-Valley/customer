import ApiManager from '@/src/apiManager/apiManager'
import { AuthProvider, useAuth } from '@/src/contexts/AuthContexts'
import { supabase } from '@/src/lib/supabase'

import { get, save } from '@/src/storage'
import { store } from '@/src/store'
import { useTheme, ThemeProvider } from '../contexts/ThemeContext'

import { StripeProvider } from '@stripe/stripe-react-native'
import { useFonts } from 'expo-font'
import { SplashScreen, Stack, useRouter } from 'expo-router'
import { StatusBar } from 'expo-status-bar'

import { useEffect, useState } from 'react'
import { ActivityIndicator, BackHandler, Image, SafeAreaView, Text, View } from 'react-native'
import { Provider } from 'react-redux'
import { SettingsProvider } from '../contexts/SettingsContext'

const pkg = require('../../package.json')

export const unstable_settings = {
    // Ensure any route can link back to `/`
    initialRouteName: 'index',

    main: {
        initialRouteName: 'home'
    }
}

SplashScreen.preventAutoHideAsync()

export default function _layout() {

    const [publishableKey, setPublishableKey] = useState('')

    const [error, setError] = useState(false)
    const [errorText, setErrorText] = useState('')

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
            console.log('Error getting app data from server. Please try again later.')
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
                        setErrorText('App Version is outdated. Please update.')
                        setError(true)
                    }
                } else if (item.data === 'Menu Version') {

                    const menuItems = await ApiManager.getMenuItems()
                    const menuCategories = await ApiManager.getMenuCategories()

                    if (!menuItems.success || !menuCategories.success) {
                        setErrorText('Error getting menu from server. Please try again later.')
                        setError(true)
                        console.log('Error getting menu from server. Please try again later.', menuItems.error, menuCategories.error)
                        return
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

        const fetchPublishableKey = async () => {
            const res = await ApiManager.getStripeKeys() // fetch key from server here
            if (!res.success) {
                setErrorText('Error Connecting to server. Please try again later.')
                setError(true)
                return
            }

            setPublishableKey(res.data.publishableKey)
        }

        fetchPublishableKey()
        checkAppData()

    }, [])

    return (

        <Provider store={store}>
            <SettingsProvider>
                <ThemeProvider>
                    <StripeProvider
                        merchantIdentifier={'merchant.com.nexacommerce.indianvalley'}
                        publishableKey={publishableKey}>
                        <AuthProvider>
                            {error? (
                                <View className="flex-1 justify-center items-center">
                                    <Text className="text-red-700 text-center font-bold text-3xl">An Error
                                        Occurred</Text>
                                    <Image source={require('@/assets/images/crying.gif')}
                                           className="w-80 h-80"/>
                                    <Text className="text-gray-600 text-center font-bold">{errorText}</Text>
                                </View>
                            ) :
                                <MainLayout/>
                            }
                        </AuthProvider>
                    </StripeProvider>
                </ThemeProvider>
            </SettingsProvider>
        </Provider>
    )
}


function MainLayout() {

    const { setAuth, setUserData, setUserDataLoading, userDataLoading } = useAuth()
    const { dark } = useTheme()

    const router = useRouter()

    const [fontsLoaded, fontsError] = useFonts({
        ShantellSans: require('@/assets/fonts/ShantellSans-Regular.ttf'),
        ShantellSansExtraBold: require('@/assets/fonts/ShantellSans-ExtraBold.ttf'),
        caligula: require('@/assets/fonts/caligula.ttf'),
        BebasNeue: require('@/assets/fonts/BebasNeue.otf')
    })

    useEffect(() => {
        if (fontsLoaded || fontsError) {
            console.log('fonts loaded', fontsLoaded, fontsError)
            SplashScreen.hideAsync()
        }

    }, [fontsLoaded, fontsError])

    const updateUserData = async (user) => {
        let res = await ApiManager.getCustomerDetails(user.id)
        console.log(res)

        if (res.success) {
            setUserData({ ...res.data, ...user, customer_id: res.data.id })
        } else {
            console.log('error getting user details', res)
        }
        setUserDataLoading(false)
    }

    useEffect(() => {
        supabase.auth.onAuthStateChange((_event, session) => {
            console.log(_event)
            if (session) {
                if (_event === 'INITIAL_SESSION' || _event === 'SIGNED_IN') {
                    setUserDataLoading(true)

                    setAuth(session?.user)
                    updateUserData(session?.user).then(
                        () => router.replace('/')
                    )
                }
            } else {
                setAuth(null)
                router.replace('/welcome')
            }
        }, [])

        const backHandler = BackHandler.addEventListener('hardwareBackPress', () => true)
        return () => backHandler.remove()

    }, [])

    return (
        <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="index" options={{ title: 'index' }}/>
            <Stack.Screen name="welcome" options={{ title: 'welcome' }}/>
            <Stack.Screen name="login" options={{ title: 'login' }}/>
            <Stack.Screen name="signup" options={{ title: 'signup' }}/>

            <Stack.Screen name="(tabs)" options={{ headerShown: false }}/>

        </Stack>
    )
}

