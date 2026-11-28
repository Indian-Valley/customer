import ApiManager from '@/src/apiManager/apiManager'
import Header from '../../../components/ui/Header/Header'
import OrderAccordion from '../../../components/home/OrderAccordion'
import { useAuth } from '@/src/contexts/AuthContexts'
import { useTheme } from '@/src/contexts/ThemeContext'
import { Icon } from '@rneui/themed'
import { useEffect, useState } from 'react'
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, View } from 'react-native'


export default function OrderHistoryScreen() {

    const { colors, textStyle, backgroundStyle, shadowStyle } = useTheme()

    const { user, userDataLoading } = useAuth()
    const [loading, setLoading] = useState(true)
    const [prevOrders, setPrevOrders] = useState([])
    const [addresses, setAddresses] = useState(null)

    const loadAddresses = async () => {
        const res = await ApiManager.getCustomerAddress(user.customer_id)
        if (res.success) {
            setAddresses(res.data)
        } else {
            console.log('error: ', res)
            Alert.alert('Failed to load user addresses', res.error)
        }
    }

    const getPreviousOrders = async () => {
        const res = await ApiManager.getPreviousOrders(user.customer_id)
        if (res.success) {
            setPrevOrders(res.data)
        } else {
            console.log('error: ', res)
            Alert.alert('Error', 'Failed to get previous orders')
        }
    }
    useEffect(() => {
        if (!userDataLoading) {
            setLoading(true)

            async function load() {
                await getPreviousOrders()
                await loadAddresses()
                setLoading(false)
            }

            load()
        }
    }, [userDataLoading])

    return (
        <View style={backgroundStyle} className="flex-1">
            <Header title="Order History" hasBack={true} showAccount={true}/>

            {userDataLoading || loading? (
                <View style={styles.loadingWrap}>
                    <ActivityIndicator size="large" color={colors.link}/>
                    <Text style={[textStyle, styles.loadingText]}>Loading your orders…</Text>
                </View>
            ) : prevOrders.length === 0? (
                <View style={styles.emptyWrap}>
                    <View style={styles.emptyContent}>
                        <View style={[styles.emptyIconWrap, { backgroundColor: colors.border + '18' }]}>
                            <Icon name="receipt-long" type="material" size={40} color={colors.border}/>
                        </View>
                        <Text style={[textStyle, styles.emptyTitle]}>No Orders Yet</Text>
                        <Text style={[textStyle, styles.emptySubtitle]}>
                            When you place your first order,{'\n'}it will appear here
                        </Text>
                    </View>
                </View>
            ) : (
                    <ScrollView
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={{ paddingBottom: 32 }}>

                        {/* ── Order count summary ── */}
                        <View>
                            <View style={[styles.summaryRow, { borderBottomColor: colors.border + '18' }]}>
                                <View style={[styles.summaryIconWrap, { backgroundColor: colors.link + '15' }]}>
                                    <Icon name="history" type="material" size={18} color={colors.link}/>
                                </View>
                                <Text style={[textStyle, styles.summaryText]}>
                                    {prevOrders.length} {prevOrders.length === 1? 'order' : 'orders'} found
                                </Text>
                            </View>
                        </View>

                        {/* ── Order list ── */}
                        <View>
                            {prevOrders.map((order, index) => (
                                <View key={order.id}
                                      style={[{ backgroundColor: colors.card }, shadowStyle, styles.card]}>
                                    <OrderAccordion order={order}
                                                    address={addresses.filter(a => a.id === order.delivery_address)[0]}/>
                                </View>
                            ))}
                        </View>
                    </ScrollView>
                )}
        </View>
    )
}

const styles = StyleSheet.create({
    // Loading
    loadingWrap: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12
    },
    loadingText: {
        fontSize: 14,
        opacity: 0.5
    },

    // Empty
    emptyWrap: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center'
    },
    emptyContent: {
        alignItems: 'center',
        paddingHorizontal: 32
    },
    emptyIconWrap: {
        width: 80,
        height: 80,
        borderRadius: 24,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16
    },
    emptyTitle: {
        fontSize: 20,
        fontWeight: '700',
        marginBottom: 8
    },
    emptySubtitle: {
        fontSize: 14,
        opacity: 0.5,
        textAlign: 'center',
        lineHeight: 20
    },

    // Summary
    summaryRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        marginHorizontal: 16,
        paddingVertical: 16,
        borderBottomWidth: 1
    },
    summaryIconWrap: {
        width: 32,
        height: 32,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center'
    },
    summaryText: {
        fontSize: 14,
        fontWeight: '600',
        opacity: 0.6
    },

    // Card
    card: {
        marginHorizontal: 16,
        marginTop: 12,
        borderRadius: 20,
        overflow: 'hidden'
    }
})