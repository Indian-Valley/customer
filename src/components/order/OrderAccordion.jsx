import { useTheme } from '@/src/contexts/ThemeContext'
import { formatDateFull } from '@/src/utils/formatter'
import { Icon } from '@rneui/themed'
import { useState } from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'


export default function OrderAccordion({ order, address }) {

    const { colors, textStyle, shadowStyle } = useTheme()
    const [expanded, setExpanded] = useState(false)

    return (
        <View style={[styles.container, { borderBottomColor: colors.border + '18' }]}>
            <TouchableOpacity
                onPress={() => setExpanded(!expanded)}
                activeOpacity={0.7}
                style={styles.header}>

                <View style={[styles.iconWrap, { backgroundColor: colors.link + '15' }]}>
                    <Icon
                        name={order.is_delivery? 'moped' : 'food-takeout-box'}
                        size={22}
                        type="material-community"
                        color={colors.link}/>
                </View>

                <View style={styles.headerContent}>
                    <View style={styles.headerTopRow}>
                        <Text style={[textStyle, styles.orderTitle]}>Order #{order.id}</Text>
                        <Text style={[textStyle, styles.orderPrice]}>£{order.total_price.toFixed(2)}</Text>
                    </View>
                    <Text style={[textStyle, styles.orderDate]}>{formatDateFull(order.created_at)}</Text>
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

                    {order.is_delivery && (
                        <View style={[styles.deliveryInfo, { backgroundColor: colors.link + '08' }]}>
                            <Icon name="place" type="material" size={16} color={colors.link}/>
                            <View>
                                <Text style={[textStyle, styles.deliveryLabel]}>Delivered to</Text>

                                <Text style={textStyle} className="text-sm">{address.line1}</Text>
                                {address.line2 &&
                                    <Text style={textStyle} className="text-sm">{address.line2}</Text>}
                                <Text style={textStyle} className="text-sm">{address.town}</Text>
                                <Text style={textStyle} className="text-sm">{address.postcode}</Text>
                            </View>
                        </View>
                    )}

                    <View style={[styles.divider, { backgroundColor: colors.border + '15' }]}/>

                    {/* Action buttons */}
                    {/*<View style={styles.actionsRow}>*/}
                    {/*    <TouchableOpacity*/}
                    {/*        onPress={() => {}}*/}
                    {/*        style={[styles.actionBtn, { backgroundColor: colors.link + '12' }]}*/}
                    {/*        activeOpacity={0.7}>*/}
                    {/*        <Icon name="star-outline" type="material" size={18} color={colors.link}/>*/}
                    {/*        <Text style={[styles.actionBtnText, { color: colors.link }]}>Review</Text>*/}
                    {/*    </TouchableOpacity>*/}
                    {/*    <TouchableOpacity*/}
                    {/*        onPress={() => {}}*/}
                    {/*        style={[styles.actionBtn, { backgroundColor: colors.link }]}*/}
                    {/*        activeOpacity={0.7}>*/}
                    {/*        <Icon name="refresh" type="material" size={18} color="#fff"/>*/}
                    {/*        <Text style={[styles.actionBtnText, { color: '#fff' }]}>Reorder</Text>*/}
                    {/*    </TouchableOpacity>*/}
                    {/*</View>*/}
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
    orderPrice: {
        fontSize: 15,
        fontWeight: '700'
    },
    orderDate: {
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
        marginVertical: 8
    },
    deliveryLabel: {
        fontSize: 11,
        opacity: 0.5
    },
    deliveryAddress: {
        fontSize: 13,
        fontWeight: '600'
    },

    actionsRow: {
        flexDirection: 'row',
        gap: 10,
        marginTop: 8
    },
    actionBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        paddingVertical: 12,
        borderRadius: 12
    },
    actionBtnText: {
        fontSize: 14,
        fontWeight: '700'
    }
})