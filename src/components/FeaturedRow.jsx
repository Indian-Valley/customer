import { useTheme } from '@/src/contexts/ThemeContext'
import { ScrollView, Text, TouchableOpacity, View } from 'react-native'
import ItemCard from './ItemCard'

export default function FeaturedRow({ title, description, items }) {
    const { colors, textStyle } = useTheme()

    return (
        <View className="mt-2">
            <View className="flex-row justify-between items-center px-4 py-2">
                <View>
                    <Text style={textStyle} className="font-bold text-xl">{title}</Text>
                    <Text style={textStyle} className="text-sm">{description}</Text>
                </View>
                <TouchableOpacity onPress={() => {}}>
                    <Text style={textStyle} className="font-semibold">See All</Text>
                </TouchableOpacity>
            </View>
            <ScrollView horizontal={true}
                        showsHorizontalScrollIndicator={false}
                        className="px-4 py-8 -my-4">
                {
                    items.map((item, index) => (
                        <ItemCard item={item} key={index}/>
                    ))
                }
            </ScrollView>
        </View>
    )
}