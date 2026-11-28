import TabBar from '@/src/components/ui/TabBar/TabBar'
import { selectCartItems } from '@/src/slices/cartSlice'
import { selectOrderType } from '@/src/slices/orderDetailsSlice'

import FontAwesome from '@expo/vector-icons/FontAwesome'
import { MaterialIcons, Feather } from '@expo/vector-icons'
import { Icon } from '@rneui/themed'
import { Tabs, useRouter } from 'expo-router'
import { useSelector } from 'react-redux'


export default function Layout() {

    const cartItems = useSelector(selectCartItems)
    const orderType = useSelector(selectOrderType)

    const router = useRouter()

    return (
        <Tabs screenOptions={{ headerShown: false }} tabBar={props => <TabBar {...props} />}>
            <Tabs.Screen name="home"
                         options={{
                             title: 'Home',
                             tabBarIcon: ({ color }) => <FontAwesome size={24} name="home" color={color}/>
                         }}

            />
            <Tabs.Screen name="offers"
                         options={{
                             title: 'Offers',
                             tabBarIcon: ({ color }) => <FontAwesome size={24} name="money" color={color}/>
                         }}
            />
            <Tabs.Screen name="order"
                         options={{
                             title: 'Order',
                             tabBarIcon: ({ color }) => <FontAwesome size={22} name="shopping-bag" color={color}/>,
                             tabBarBadge: cartItems.length > 0? cartItems.length : undefined,
                             tabBarBadgeStyle: {
                                 backgroundColor: 'green'
                             }
                         }}
            />
            <Tabs.Screen name="more"
                         options={{
                             title: 'Options',
                             tabBarIcon: ({ color }) => <Icon type='material' name="more-horiz" size={24} color={color}/>
                         }}
            />
        </Tabs>
    )
}

