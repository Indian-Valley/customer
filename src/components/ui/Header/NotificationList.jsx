import { useTheme } from '@/src/contexts/ThemeContext'
import { formatDateShort } from '@/src/utils/formatter'
import React, { useMemo } from 'react'
import { ActivityIndicator, SectionList, Text, View } from 'react-native'

const groupNotifications = (notifications) => {
    if (!notifications) return []

    const groups = {
        'Today': [],
        'This Week': [],
        'This Month': [],
        'Older': []
    }

    const now = new Date()
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate())

    // Start of current week (Sunday)
    const startOfWeek = new Date(startOfToday)
    startOfWeek.setDate(startOfToday.getDate() - startOfToday.getDay())

    // Start of current month
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)

    notifications.forEach((item) => {
        const date = new Date(item.created_at)

        if (date >= startOfToday) {
            groups['Today'].push(item)
        } else if (date >= startOfWeek) {
            groups['This Week'].push(item)
        } else if (date >= startOfMonth) {
            groups['This Month'].push(item)
        } else {
            groups['Older'].push(item)
        }
    })

    // Filter out empty categories and format for SectionList
    return Object.keys(groups)
                 .filter((key) => groups[key].length > 0)
                 .map((key) => ({
                     title: key,
                     data: groups[key]
                 }))
}

export function NotificationList({ notifs }) {
    // Memoize grouped data so it only recalculates when notifs change
    const sections = useMemo(() => groupNotifications(notifs), [notifs])

    const { colors, textStyle } = useTheme()

    if (notifs === null) {
        return (
            <View className="flex-1 justify-center items-center py-12">
                <ActivityIndicator size="large" color={colors.text}/>
            </View>
        )
    }

    return (
        <SectionList sections={sections}
                     keyExtractor={(item, index) => item.id?.toString() || index.toString()}
                     contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }}
                     stickySectionHeadersEnabled={false}
                     ListEmptyComponent={
                         <View className="flex-1 justify-center items-center py-16">
                             <View className="w-12 h-12 rounded-full items-center justify-center mb-3 opacity-50"
                                   style={{ backgroundColor: colors.text }}>
                                 <Text style={{ color: colors.card }} className="text-xl font-bold">!</Text>
                             </View>
                             <Text style={textStyle} className="font-semibold text-base opacity-70">
                                 No Notifications
                             </Text>
                             <Text style={textStyle} className="text-xs opacity-40 mt-1">
                                 You're all caught up!
                             </Text>
                         </View>
                     }
                     renderSectionHeader={({ section: { title } }) => (
                         <View className="pt-5 pb-2 px-4">
                             <Text style={textStyle}
                                   className="text-xs font-bold uppercase tracking-wider opacity-50">
                                 {title}
                             </Text>
                         </View>
                     )}
                     renderItem={({ item }) => (
                         <View className="mb-2 p-4 rounded-2xl flex-row items-start justify-between border"
                             style={{
                                 backgroundColor: colors.card,
                                 borderColor: colors.border || 'rgba(0,0,0,0.05)',
                                 shadowColor: '#000',
                                 shadowOffset: { width: 0, height: 1 },
                                 shadowOpacity: 0.05,
                                 shadowRadius: 3,
                                 elevation: 1
                             }}>

                             <View className="flex-1 mr-3">
                                 <Text style={textStyle}
                                       className="font-semibold text-sm mb-1 leading-tight">
                                     {item.title}
                                 </Text>
                                 <Text style={textStyle}
                                       className="text-xs opacity-60 leading-relaxed"
                                       numberOfLines={item.type === 'ORDER_STATUS_UPDATE'? 2 : undefined}>
                                     {item.message}
                                 </Text>
                             </View>

                             <Text style={textStyle}
                                   className="text-[10px] font-medium opacity-40 mt-0.5">
                                 {formatDateShort(item.created_at)}
                             </Text>
                         </View>
                     )}
        />)
}