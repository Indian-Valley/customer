import DishRow from '@/src/components/DishRow'
import { Icon, ListItem } from '@rneui/themed'
import { useState } from 'react'
import { View } from 'react-native'
import { useTheme } from '@/src/contexts/ThemeContext'

export default function MenuCategoryRow({ section, active, setActive }) {

    const { colors, textStyle } = useTheme()
    return (
        <View className='border-y-2 border-gray-500 mb-2' style={{ backgroundColor: colors.card }}>
            <ListItem.Accordion title="Category"
                                isExpanded={active}
                                bottomDivider
                                containerStyle={{ backgroundColor: 'none' }}

                                icon={<Icon name={'chevron-down'} color={colors.text} type="material-community" size={30}/>}
                                onPress={() => {
                                    if (!active) {
                                        setActive(section.id)
                                    } else {
                                        setActive(0)
                                    }
                                }}
                                content={
                                    <ListItem.Content>
                                        <ListItem.Title style={textStyle} className='font-extrabold text-xl p-2'>{section.title}</ListItem.Title>

                                    </ListItem.Content>
                                }>
                <View className="p-2">
                    {section.data.map(item => (<DishRow key={item.id} item={item}/>))}

                </View>
            </ListItem.Accordion>
        </View>

    )
}