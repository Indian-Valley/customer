import TabBar from '@/src/components/ui/TabBar/TabBar'
import { TabScreenArea, useWindowLayout } from '@/src/contexts/LayoutContext'
import { numCartItems } from '@/src/slices/cartSlice'

import { Tabs } from 'expo-router'
import { useSelector } from 'react-redux'

export default function Layout() {

    const basketCount = useSelector(numCartItems)
    const { nav } = useWindowLayout()

    // TabBar draws the icons itself, so `tabBarIcon` holds an icon name rather than a component.
    const tab = (title: string, icon: string, badge?: number) => ({
        title, tabBarIcon: icon as any, tabBarBadge: badge
    })

    return (
        <TabScreenArea>
            <Tabs screenOptions={{ headerShown: false, tabBarPosition: nav }} tabBar={props => <TabBar {...props}/>}>
                <Tabs.Screen name="home" options={tab('Home', 'home-variant')}/>
                <Tabs.Screen name="offers" options={tab('Offers', 'ticket-percent')}/>
                <Tabs.Screen name="order" options={tab('Order', 'shopping', basketCount || undefined)}/>
                <Tabs.Screen name="more" options={tab('More', 'dots-horizontal')}/>
            </Tabs>
        </TabScreenArea>
    )
}
