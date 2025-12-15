import { useTheme } from '@/src/contexts/ThemeContext'
import { Divider, Icon, ListItem } from '@rneui/themed'
import { useEffect, useState } from 'react'
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'

const formatDate = (date) => {
    let formatted = new Date(date)

    return formatted.toLocaleDateString('en-GB', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: 'numeric',
        minute: 'numeric'
    })
}

export default function OrderAccordion({ order }) {

    const { colors, textStyle } = useTheme()
    const [expanded, setExpanded] = useState(false)

    return (
        <View style={{ backgroundColor: colors.card }} className="my-2 mx-4 rounded-2xl border-2 border-gray-500">
            <ListItem.Accordion
                key={order.id}
                icon={<Icon name={'chevron-down'} color={colors.text} type="material-community"/>}
                containerStyle={{ backgroundColor: 'none' }}
                content={
                    <>
                        <Icon name={order.is_delivery? 'moped' : 'food-takeout-box'} size={30}
                              type="material-community" color={colors.text}/>
                        <ListItem.Content className='pl-4'>
                            <View className="w-full flex-row justify-between items-center py-2">
                                <ListItem.Title
                                    style={textStyle}>Order
                                    #{order.id}</ListItem.Title>
                                <Text style={textStyle}>£{order.total_price.toFixed(2)}</Text>

                            </View>
                            <ListItem.Subtitle style={textStyle}
                                               className="text-xs">{formatDate(order.created_at)}</ListItem.Subtitle>
                        </ListItem.Content>
                    </>
                }
                isExpanded={expanded}
                onPress={() => {
                    setExpanded(!expanded)
                }}
            >
                <View className="p-4">

                    <Divider inset={true} insetType="middle"/>
                    <View className="py-4">

                        {order.items.map((item, i) => (
                            <View key={i} className="flex-row justify-between py-1">
                                <Text style={textStyle}>{item.quantity}x {item.name}</Text>
                                <Text style={textStyle}>£{item.price.toFixed(2)}</Text>
                            </View>
                        ))}

                        {order.is_delivery
                            ? (<>
                                <Text>Delivery to</Text>
                                <Text>{order.delivery_address}</Text>
                            </>)
                            : null
                        }

                    </View>
                    <Divider inset={true} insetType="middle"/>

                    <View className="flex-row justify-between items-center mt-4 ">
                        <Text style={textStyle} className="font-bold text-lg">Enjoyed it?</Text>
                        <TouchableOpacity
                            style={{ borderWidth: StyleSheet.hairlineWidth, borderColor: colors.link }}
                            onPress={() => {}}
                            className="px-4 py-2 rounded-full">
                            <Text style={{ color: colors.link }}
                                  className="text-lg font-bold">Leave a Review</Text>
                        </TouchableOpacity>
                    </View>
                    <View className="flex-row justify-between mt-4 items-center">
                        <Text style={textStyle} className="font-bold text-lg">Want it again?</Text>
                        <TouchableOpacity
                            style={{ borderWidth: StyleSheet.hairlineWidth, borderColor: colors.link }}
                            onPress={() => {}}
                            className="px-4 py-2 rounded-full">
                            <Text style={{ color: colors.link }}
                                  className="text-lg font-bold">Reorder Now</Text>
                        </TouchableOpacity>
                    </View>
                </View>

            </ListItem.Accordion>
        </View>
    )
}