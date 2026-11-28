import DishRow from 'src/components/order/DishRow'
import { useTheme } from 'src/contexts/ThemeContext'
import { Divider, Icon, Overlay } from '@rneui/themed'
import { useState } from 'react'
import { ScrollView, Text, TouchableOpacity, View } from 'react-native'


export default function DishRowWithOptions({ item }) {

    const { colors, textStyle, backgroundStyle } = useTheme()

    const [overlay, setOverlay] = useState(false)

    const toItem = (option) => {
        return {
            id: `${item.id}.${option.id}`,
            name: (option.prefix? option.prefix + ' ' : '') + item.name + (option.suffix? ' ' + option.suffix : ''),
            description: item.description,
            price: Number(item.price) + Number(option.price_modifier? option.price_modifier : 0),
            option_data: option
        }
    }

    return (
        <View style={{ backgroundColor: colors.card }}
              className="flex-row items-center p-2 rounded-3xl mt-1 mx-2 justify-between">

            <View className="px-2 w-1/2 flex-row items-center">
                <Text style={textStyle} className="mr-1">{item.name}</Text>
                {item.description? (
                    <TouchableOpacity onPress={() => setOverlay(true)}>
                        <Icon name="info" size={20} color={colors.text}/>
                    </TouchableOpacity>
                ) : null}
            </View>

            <View className="flex-row w-1/2 justify-end pl-2 items-center">

                <View className="flex-row items-center">

                    <TouchableOpacity
                        onPressIn={() => setOverlay(true)}
                        style={{ backgroundColor: colors.link }}
                        className="p-1 rounded-full">
                        <Icon name="chevron-right" size={20} color={colors.linkText}/>
                    </TouchableOpacity>
                </View>
            </View>

            <Overlay isVisible={overlay}
                     onBackdropPress={() => setOverlay(false)}
                     overlayStyle={{
                         backgroundColor: colors.card, width: '80%', maxHeight:'50%', padding: 20, borderRadius: 20
                     }}>
                <View className="flex-row justify-between items-center pb-4">
                    <Text style={textStyle} className="font-bold text-2xl w-4/5">{item.name}</Text>
                    <TouchableOpacity onPress={() => setOverlay(false)} style={{ backgroundColor: colors.link }}
                                      className="rounded-full p-1">
                        <Icon name="close" size={20} color={colors.linkText}/>
                    </TouchableOpacity>
                </View>
                <Divider/>

                <ScrollView >

                    {item.description? (
                        <View className="p-4">
                            <Text style={textStyle} className="font-bold text-lg">Description</Text>
                            <Text style={textStyle} className="text-xs mr-4 p-1">{item.description}</Text>
                        </View>
                    ) : null}

                    <View className="p-4">
                        <Text style={textStyle} className="font-bold text-lg">Options</Text>
                    </View>

                    {item.options.map((option, index) => (
                        <DishRow item={toItem(option)} key={index}/>
                    ))}
                </ScrollView>


            </Overlay>

        </View>
    )
}