import { useTheme } from '@/src/contexts/ThemeContext'
import { Divider, Icon, Overlay } from '@rneui/themed'
import { useState } from 'react'
import { Text, TouchableOpacity, View } from 'react-native'
import { useDispatch, useSelector } from 'react-redux'
import { addToCart, numCartItemsById, removeFromCart } from '../slices/cartSlice'

export default function DishRow({ item }) {

    const { colors, textStyle, backgroundStyle } = useTheme()

    const dispatch = useDispatch()

    const handleIncrease = () => {
        dispatch(addToCart({ ...item }))
    }
    const handleDecrease = () => {
        dispatch(removeFromCart({ id: item.id }))
    }

    const [overlay, setOverlay] = useState(false)

    const totalItems = useSelector(state => numCartItemsById(state, item.id))

    return (
        <View style={{ backgroundColor: colors.card }}
              className="flex-row items-center p-2 rounded-3xl mt-1 mx-2 justify-between">

            <View className='absolute w-20 bg-red-500'></View>
            <View className="px-2 w-3/5 flex-row items-center">
                <Text style={textStyle} className="mr-1">{item.name}</Text>
                {item.description? <TouchableOpacity onPress={() => setOverlay(true)}>
                    <Icon name="info" size={20} color={colors.text}/>
                </TouchableOpacity> : null}
            </View>

            <View className="flex-row justify-between pl-2 items-center">
                <Text style={textStyle} className="text-md px-2 font-bold">{`£${item.price.toFixed(2)}`}</Text>

                <View className="flex-row items-center">
                    {(totalItems > 0)? (<>
                        <TouchableOpacity onPressIn={handleDecrease}
                                          disabled={!totalItems}

                                          style={{ backgroundColor: colors.link }}
                                          className="p-1 rounded-full">
                            <Icon name="remove" size={20} color={colors.linkText}/>
                        </TouchableOpacity>
                        <Text style={textStyle} className="px-2 text-lg">
                            {totalItems}
                        </Text>
                    </>) : null}

                    <TouchableOpacity
                        onPressIn={handleIncrease}
                        style={{ backgroundColor: colors.link }}
                        className="p-1 rounded-full">
                        <Icon name="add" size={20} color={colors.linkText}/>
                    </TouchableOpacity>
                </View>
            </View>
            {item.description? <Overlay isVisible={overlay}
                                        onBackdropPress={() => setOverlay(false)}
                                        overlayStyle={{
                                            backgroundColor: colors.card, width: '80%', padding: 20, borderRadius: 20
                                        }}>
                    <View className="flex-row justify-between items-center pb-4">
                        <Text style={textStyle} className="font-bold text-2xl w-4/5">{item.name}</Text>
                        <TouchableOpacity onPress={() => setOverlay(false)} style={{ backgroundColor: colors.link }}
                                          className="rounded-full p-1">
                            <Icon name="close" size={20} color={colors.linkText}/>
                        </TouchableOpacity>
                    </View>
                    <Divider/>

                    <View className="p-4">
                        <Text style={textStyle} className="font-bold text-lg">Description</Text>
                        <Text style={textStyle} className="text-xs mr-4 p-1">{item.description}</Text>
                    </View>
                </Overlay>

                : null}
        </View>
        )
}