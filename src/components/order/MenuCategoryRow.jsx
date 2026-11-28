import DishRow from 'src/components/order/DishRow'
import { useTheme } from 'src/contexts/ThemeContext'
import { Icon } from '@rneui/themed'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import DishRowWithOptions from 'src/components/order/DishRowWithOptions'

export default function MenuCategoryRow({ section, active, setActive }) {

    const { colors, textStyle, shadowStyle } = useTheme()

    return (
        <View style={[{ backgroundColor: colors.card }, shadowStyle, styles.container]}>
            <TouchableOpacity
                onPress={() => {
                    if (!active) {
                        setActive(section.id)
                    } else {
                        setActive(0)
                    }
                }}
                activeOpacity={0.7}
                style={[styles.header, { borderBottomColor: active ? colors.border + '18' : 'transparent' }]}>

                <View style={[styles.iconWrap, { backgroundColor: active ? colors.link + '15' : colors.background + '66' }]}>
                    <Icon
                        name="restaurant"
                        type="material"
                        size={18}
                        color={active ? colors.link : colors.text} />
                </View>

                <Text style={[textStyle, styles.categoryTitle]}>{section.title}</Text>

                {section.description && (
                    <Text style={[textStyle, styles.categoryDesc]} numberOfLines={1}>
                        {section.description}
                    </Text>
                )}

                <Icon
                    name={active ? 'chevron-up' : 'chevron-down'}
                    type="material-community"
                    size={22}
                    color={colors.border} />
            </TouchableOpacity>

            {active && (
                <View style={styles.dishesWrap}>
                    {section.data.map(item => item.options ?
                        <DishRowWithOptions key={item.id} item={item}/> :
                        <DishRow key={item.id} item={item}/>
                    )}
                </View>
            )}
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        marginHorizontal: 12,
        marginBottom: 8,
        borderRadius: 16,
        overflow: 'hidden',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingHorizontal: 16,
        paddingVertical: 16,
        borderBottomWidth: 1,
    },
    iconWrap: {
        width: 36,
        height: 36,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    categoryTitle: {
        flex: 1,
        fontSize: 16,
        fontWeight: '700',
    },
    categoryDesc: {
        fontSize: 12,
        opacity: 0.5,
        maxWidth: '40%',
    },
    dishesWrap: {
        paddingVertical: 4,
        paddingHorizontal: 4,
    },
})