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
                        <Icon name={order.is_delivery? 'moped' : 'store'} size={30}
                              type="material-community" color={colors.text}/>
                        <ListItem.Content className='pl-4'>
                            <View className="w-full flex-row justify-between items-center py-2">
                                <ListItem.Title style={textStyle}>
                                    Order #{order.id}
                                </ListItem.Title>

                                <Text style={textStyle}>{order.target_time}</Text>

                            </View>
                            <ListItem.Subtitle style={textStyle}
                                               className="text-xs">{order.items.reduce((total, item)=> total + item.quantity, 0)} items, £{order.total_price.toFixed(2)}</ListItem.Subtitle>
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
                </View>

            </ListItem.Accordion>
        </View>
    )
}