import TabBarButton from 'src/components/ui/TabBar/TabBarButton'
import { useTheme } from 'src/contexts/ThemeContext'
import { StyleSheet, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'


export default function TabBar({ state, descriptors, emitter, navigateToTab }) {

    const { colors, shadowStyle } = useTheme()
    const insets = useSafeAreaInsets()

    return (
        <View
            style={[{
                backgroundColor: colors.card,
                paddingBottom: insets.bottom,
                borderTopWidth: StyleSheet.hairlineWidth
            }, shadowStyle]}
            className="flex-row justify-items-center border-gray-500 pt-3">
            {
                state.routes.map((route, i) => {
                    const { options } = descriptors[route.key]

                    if (options?.tabBarIcon !== undefined) {

                        const label =
                            options.tabBarLabel !== undefined? options.tabBarLabel :
                                options.title !== undefined? options.title :
                                    route.name

                        const onPress = () => {
                            const event = emitter.emit({
                                type: 'tabPress',
                                target: route.key,
                                canPreventDefault: true
                            })

                            if (!isFocused && !event.defaultPrevented) {
                                navigateToTab(route.key)
                            }
                        }

                        const onLongPress = () => {
                            emitter.emit({
                                type: 'tabLongPress',
                                target: route.key
                            })
                        }

                        const isFocused = state.index === i

                        return (
                            <TabBarButton key={label}
                                          label={label}
                                          tabBarIcon={options.tabBarIcon}
                                          tabBarBadge={options.tabBarBadge}
                                          tabBarBadgeStyle={options.tabBarBadgeStyle}
                                          onPress={onPress}
                                          onLongPress={onLongPress}
                                          isFocused={isFocused}/>
                        )

                    }
                })
            }
        </View>
    )
}