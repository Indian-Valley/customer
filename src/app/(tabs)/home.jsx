import ApiManager from '@/src/apiManager/apiManager'
import SignInButtons from '@/src/components/auth/SignInButtons'
import Hero from '@/src/components/home/Hero'
import Notifications from '@/src/components/home/Notifications'
import VisitUs from '@/src/components/home/VisitUs'
import Points from '@/src/components/offers/Points'
import OrderRow from '@/src/components/orders/OrderRow'
import Button, { IconButton } from '@/src/components/ui/Button'
import Card, { Hairline } from '@/src/components/ui/Card'
import { Empty, Loading } from '@/src/components/ui/Feedback'
import Header from '@/src/components/ui/Header/Header'
import { Divided } from '@/src/components/ui/Row'
import { useAuth } from '@/src/contexts/AuthContexts'
import { useLayout, useWindowLayout, WIDE_PAGE } from '@/src/contexts/LayoutContext'
import { useTheme } from '@/src/contexts/ThemeContext'
import useOrders from '@/src/hooks/useOrders'

import { useLocalSearchParams, useRouter } from 'expo-router'
import { useEffect, useState } from 'react'
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native'

const PREVIOUS_SHOWN = 3

const greeting = () => {
    const hour = new Date().getHours()
    return hour < 12? 'Good morning' : hour < 17? 'Good afternoon' : 'Good evening'
}

export default function HomeScreen() {

    const router = useRouter()
    const { colors, backgroundStyle } = useTheme()
    const { user } = useAuth()
    const { height, insets, compact, wide, gutter, contentWidth } = useLayout()
    const { nav, strip } = useWindowLayout()

    const { isGuest, live, previous, failed, addressOf, refresh, refreshing } = useOrders()

    const customerId = user?.customer_id
    const firstName = user?.first_names?.trim().split(/\s+/)[0]

    const [showNotifications, setShowNotifications] = useState(false)
    const [notifications, setNotifications] = useState(null)

    const openNotifications = async () => {
        setNotifications(null)
        setShowNotifications(true)
        try {
            const res = await ApiManager.getNotifications(customerId)
            if (!res.success) throw new Error(res.error)
            setNotifications(res.data)
        } catch (err) {
            console.log('Failed to load notifications', err)
            setNotifications([])
        }
    }

    // Set when the app was opened by tapping a pushed post.
    const { inbox } = useLocalSearchParams()
    useEffect(() => {
        if (inbox && customerId) openNotifications()
    }, [inbox, customerId])

    const pageWidth = Math.min(contentWidth - gutter * 2, WIDE_PAGE)
    const hero = compact?
        <Hero name={firstName}
              width={contentWidth}
              height={Math.min(contentWidth * 0.92, height * 0.56)}
              onOrder={() => router.navigate('/order')}/> :
        <Hero split
              name={firstName}
              width={pageWidth}
              height={Math.min(Math.max(height * 0.36, 330), 480)}
              onOrder={() => router.navigate('/order')}/>

    const liveCard = live?.length > 0 && (
        <Card icon="chef-hat" tone="gold" title={live.length === 1? 'Your order' : 'Your orders'} subtitle="We'll let you know when anything changes" padded={false}>
            <Divided>
                {live.map(order => <OrderRow key={order.id} live order={order} address={addressOf(order)} startOpen={wide && live.length === 1}/>)}
            </Divided>
        </Card>
    )

    const previousCard = (
        <Card icon="history" title="Previous orders" subtitle="Order your favourites again" padded={false}>
            {failed? (
                <Empty icon="wifi-off"
                       title="We couldn't load your orders"
                       action={{ title: 'Try again', onPress: refresh, loading: refreshing }}/>
            ) : previous === null? (
                <Loading/>
            ) : previous.length === 0? (
                <Empty icon="receipt-text-outline" title="No previous orders" text="Once you've ordered, you can reorder in one tap from here."/>
            ) : (
                <Divided>
                    {previous.slice(0, PREVIOUS_SHOWN).map(order => <OrderRow key={order.id} order={order} address={addressOf(order)}/>)}
                </Divided>
            )}
            {previous?.length > PREVIOUS_SHOWN && (<>
                <Hairline/>
                <Button variant="plain" small title="View all orders" iconRight="chevron-right" style={styles.viewAll} onPress={() => router.navigate('/more/order-history')}/>
            </>)}
        </Card>
    )

    const signInCard = (
        <Card icon="account-outline" title="Sign in to order" subtitle="Track your orders and earn rewards" right={!compact && <SignInButtons fill={false}/>}>
            {compact && <SignInButtons/>}
        </Card>
    )

    const bell = customerId && <IconButton name="bell" label="Notifications" onPress={openNotifications}/>

    // The side bar on wide screens has the logo in it; everywhere else it goes in the header.
    const logoInSideBar = nav === 'left' && !strip

    return (
        <View style={[styles.fill, backgroundStyle]}>
            <Header logo={!logoInSideBar} title={firstName? `${greeting()}, ${firstName}` : greeting()} right={bell}/>

            <ScrollView showsVerticalScrollIndicator={false}
                        refreshControl={customerId? <RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.accent} colors={[colors.accent]}/> : undefined}
                        contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}>
                {compact && hero}

                <View style={[styles.page, {
                    width: pageWidth + gutter * 2,
                    paddingHorizontal: gutter,
                    paddingTop: compact? 16 : gutter,
                    marginLeft: insets.left,
                    marginRight: insets.right
                }]}>
                    {!compact && hero}

                    {isGuest? (<>
                        {signInCard}
                        <VisitUs sideways={!compact}/>
                    </>) : wide? (
                        <View style={styles.columns}>
                            <View style={styles.mainColumn}>{liveCard}{previousCard}<Points/></View>
                            <View style={styles.sideColumn}><VisitUs/></View>
                        </View>
                    ) : (<>
                        {liveCard}
                        {previousCard}
                        <VisitUs sideways={!compact}/>
                    </>)}
                </View>
            </ScrollView>

            <Notifications items={notifications} visible={showNotifications} onClose={() => setShowNotifications(false)}/>
        </View>
    )
}

const styles = StyleSheet.create({
    fill: { flex: 1 },
    page: { alignSelf: 'center', gap: 16 },
    columns: { flexDirection: 'row', gap: 16 },
    mainColumn: { flex: 3, gap: 16 },
    sideColumn: { flex: 2 },
    viewAll: { alignSelf: 'stretch', minHeight: 48 }
})
