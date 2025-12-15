import { useTheme } from '@/src/contexts/ThemeContext'
import { ScrollView, Text, TouchableOpacity, View } from 'react-native'


export default function Categories({ categories, activeCategory, setActiveCategory }) {
    const { colors } = useTheme()

    return (
        <View className="py-4">
            <ScrollView horizontal={true}
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={{ paddingHorizontal: 15 }}
                        className="overflow-hidden">
                {
                    categories.map((category, index) => {
                        const isActive = (category.id === activeCategory)
                        return (
                            <View key={index} className="justify-center items-center mr-2">
                                <TouchableOpacity onPress={() => setActiveCategory(isActive? null : `${category.id}`)}
                                                  style={{ backgroundColor: isActive? colors.primary : colors.card }}
                                                  className="flex-row p-1 items-center rounded-full shadow">
                                    <Text style={{ color: isActive? colors.linkText : colors.text }}
                                          className="px-3">{category.id} {category.name}</Text>

                                </TouchableOpacity>

                            </View>
                        )
                    })
                }
            </ScrollView>
        </View>
    )

}