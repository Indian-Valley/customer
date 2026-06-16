import { useTheme } from '@/src/contexts/ThemeContext'
import { Icon } from '@rneui/themed'
import { useState } from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'


const formatOrderStatus = (status) => {
    if (status === 'PENDING') {
        return 'In the Kitchen!'
    } else if (status === 'DELIVERING') {
        return 'Being Delivered!'
    } else if (status === 'READY TO COLLECT') {
        return 'Ready for Collection!'
    } else if (status === 'COMPLETED') {
        return 'Completed!'
    } else {
        return 'unknown status?!'
    }
}

export default function LiveOrderAccordion({ order, address }) {

    const { colors, textStyle } = useTheme()
    const [expanded, setExpanded] = useState(false)

    return (
        <View style={[styles.container, { borderBottomColor: colors.border + '18' }]}>
            <TouchableOpacity
                onPress={() => setExpanded(!expanded)}
                activeOpacity={0.7}
                style={styles.header}>

                <View style={[styles.iconWrap, { backgroundColor: '#26A96C22' }]}>
                    <Icon
                        name={order.is_delivery? 'moped' : 'store'}
                        size={22}
                        type="material-community"
                        color="#26A96C"/>
                </View>

                <View style={styles.headerContent}>
                    <View style={styles.headerTopRow}>
                        <Text style={[textStyle, styles.orderTitle]}>Order #{order.id}</Text>
                        <View style={[styles.timeBadge, { backgroundColor: colors.link + '15' }]}>
                            <Icon name="schedule" type="material" size={12} color={colors.link}/>
                            <Text style={[styles.timeText, { color: colors.link }]}>{order.target_time}</Text>
                        </View>
                    </View>
                    <Text style={[textStyle, styles.orderSummary]}>
                        {order.items.reduce((total, item) => total + item.quantity, 0)} items •
                        £{order.total_price.toFixed(2)}
                    </Text>
                </View>

                <Icon
                    name={expanded? 'chevron-up' : 'chevron-down'}
                    type="material-community"
                    size={20}
                    color={colors.border}/>
            </TouchableOpacity>

            {expanded && (
                <View style={styles.expandedContent}>
                    <View style={[styles.divider, { backgroundColor: colors.border + '15' }]}/>

                    {/* Item list */}
                    <View style={styles.itemsList}>
                        {order.items.map((item, i) => (
                            <View key={i} style={styles.itemRow}>
                                <View style={[styles.qtyBadge, { backgroundColor: colors.link + '15' }]}>
                                    <Text style={[styles.qtyText, { color: colors.link }]}>{item.quantity}x</Text>
                                </View>
                                <Text style={[textStyle, styles.itemName]}>{item.name}</Text>
                                <Text style={[textStyle, styles.itemPrice]}>£{item.price.toFixed(2)}</Text>
                            </View>
                        ))}
                    </View>

                    {order.is_delivery? (
                        <>
                            <View className="flex-col gap-2 m-1 rounded-2xl">
                                <Text style={textStyle}>Order for Delivery</Text>
                                {order.payment_method === 'CARD'? (
                                    <Text style={textStyle}>Paid by Card</Text>
                                ) : (
                                     <Text style={textStyle} className="text-xs"><Text
                                         className="font-bold">£{order.total_price}</Text> left to pay!</Text>
                                 )}
                                <View className="flex-row items-center">
                                    <Text style={[textStyle, styles.deliveryLabel]}>Currently:</Text>
                                    <View className="py-1 px-2 mx-2 rounded-md"
                                          style={{ backgroundColor: colors.link + '22' }}>
                                        <Text style={{ color: colors.link }}
                                              className="text-xs">{formatOrderStatus(order.status)}</Text>
                                    </View>
                                </View>
                            </View>
                            <View style={[styles.deliveryInfo, { backgroundColor: colors.link + '08' }]}>
                                <Icon name="place" type="material" size={16} color={colors.link}/>
                                <View>
                                    <Text style={[textStyle, styles.deliveryLabel]}>Delivering to</Text>

                                    <Text style={textStyle} className="text-sm">{address.line1}</Text>
                                    {address.line2 &&
                                        <Text style={textStyle} className="text-sm">{address.line2}</Text>}
                                    <Text style={textStyle} className="text-sm">{address.town}</Text>
                                    <Text style={textStyle} className="text-sm">{address.postcode}</Text>
                                </View>
                            </View>
                        </>
                    ) : (
                         <View style={{ backgroundColor: colors.link + '08' }}
                               className="flex-col items-center gap-2 p-2 m-2 rounded-2xl">

                             <View className="flex-row w-full items-center">
                                 <Icon name="food-takeout-box" type="material-community" size={32} color={colors.link}/>
                                 <View className="px-4 gap-1">
                                     <Text style={textStyle}>Order for Collection</Text>
                                     {order.payment_method === 'CARD'? (
                                         <Text style={textStyle}>Paid by Card</Text>
                                     ) : (
                                          <Text style={textStyle} className="text-xs"><Text
                                              className="font-bold">£{order.total_price}</Text> left to pay!</Text>
                                      )}
                                     <View className="flex-row items-center">
                                         <Text style={[textStyle, styles.deliveryLabel]}>Currently:</Text>
                                         <View className="py-1 px-2 mx-2 rounded-md"
                                               style={{ backgroundColor: colors.link + '22' }}>
                                             <Text style={{ color: colors.link }}
                                                   className="text-xs">{formatOrderStatus(order.status)}</Text>
                                         </View>
                                     </View>
                                 </View>
                             </View>

                         </View>
                     )}
                </View>
            )}
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        borderBottomWidth: 1
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        padding: 16
    },
    iconWrap: {
        width: 44,
        height: 44,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center'
    },
    headerContent: {
        flex: 1
    },
    headerTopRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center'
    },
    orderTitle: {
        fontSize: 15,
        fontWeight: '700'
    },
    timeBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 999
    },
    timeText: {
        fontSize: 12,
        fontWeight: '700'
    },
    orderSummary: {
        fontSize: 12,
        opacity: 0.5,
        marginTop: 2
    },

    expandedContent: {
        paddingHorizontal: 16,
        paddingBottom: 16
    },
    divider: {
        height: 1,
        marginVertical: 4
    },
    itemsList: {
        paddingVertical: 8,
        gap: 6
    },
    itemRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10
    },
    qtyBadge: {
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 6
    },
    qtyText: {
        fontWeight: 'bold',
        fontSize: 12
    },
    itemName: {
        flex: 1,
        fontSize: 14,
        fontWeight: '500'
    },
    itemPrice: {
        fontSize: 13,
        fontWeight: '600',
        opacity: 0.7
    },

    deliveryInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        padding: 12,
        borderRadius: 12,
        marginTop: 8
    },
    deliveryLabel: {
        fontSize: 11,
        opacity: 0.5
    },
    deliveryAddress: {
        fontSize: 13,
        fontWeight: '600'
    }
})