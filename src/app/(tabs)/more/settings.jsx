import Header from '@/src/components/Header'
import { useSettings } from '@/src/contexts/SettingsContext'
import { useTheme } from '@/src/contexts/ThemeContext'
import { Icon, ListItem, Switch } from '@rneui/themed'

import { Alert, ScrollView, TouchableHighlight, TouchableOpacity, View } from 'react-native'


export default function SettingsScreen() {

    const { colors, textStyle, backgroundStyle } = useTheme()
    const { settings, updateSetting, resetSettings } = useSettings()

    const onReset = async () => {
        Alert.alert('Confirm', 'Are you sure you want to clear your settings?', [
            {
                text: 'Cancel',
                style: 'cancel'
            }, {
                text: 'Reset',
                onPress: resetSettings,
                style: 'destructive'
            }
        ])
    }

    const notificationTypes = [
        {
            title: 'Order Status Notifications',
            value: settings.notificationsOrderStatus,
            onPress: (value) => updateSetting('notificationsOrderStatus', value)
        },
        {
            title: 'Special Offers Notifications',
            value: settings.notificationsOffers,
            onPress: (value) => updateSetting('notificationsOffers', value)
        },
        {
            title: 'Other Notifications',
            value: settings.notificationsOther,
            onPress: (value) => updateSetting('notificationsOther', value)
        }
    ]

    return (
        <View style={backgroundStyle} className="flex-1">
            <Header title="Settings" hasBack={true} padding={4}/>

            <ScrollView showsVerticalScrollIndicator={false}>

                <View className="border-y border-gray-500 mt-4">

                    <ListItem onPress={onReset}
                              Component={TouchableOpacity}
                              containerStyle={{ backgroundColor: colors.card, padding: 16 }}>
                        <Icon name="settings-backup-restore" size={30} color={colors.defaultText}/>
                        <ListItem.Content>
                            <ListItem.Title style={textStyle}>Reset Settings</ListItem.Title>
                        </ListItem.Content>

                    </ListItem>
                </View>

                {/* Theme */}

                <View className="border-y border-gray-500 mt-4">
                    <ListItem Component={TouchableHighlight}
                              containerStyle={{ backgroundColor: colors.card }}
                              bottomDivider>
                        <ListItem.Content>
                            <ListItem.Title style={textStyle}>Follow System Theme</ListItem.Title>
                        </ListItem.Content>
                        <Switch color={colors.link}
                                value={settings.followSystemTheme}
                                onValueChange={(value) => { updateSetting('followSystemTheme', value) }}/>
                    </ListItem>

                    <ListItem onPress={() => {}}
                              containerStyle={{ backgroundColor: colors.card }}
                              bottomDivider>
                        <ListItem.Content>
                            <ListItem.Title style={textStyle}>Dark Mode</ListItem.Title>
                        </ListItem.Content>
                        <ListItem.Content
                            disabled={settings.followSystemTheme}
                            right>
                            <Switch color={colors.link}
                                    value={settings.darkMode}
                                    disabled={settings.followSystemTheme}
                                    onValueChange={(value) => { updateSetting('darkMode', value) }}/>
                        </ListItem.Content>
                    </ListItem>

                </View>

                {/* Notification */}
                <View className="border-y border-gray-500 mt-4">
                    <ListItem.Accordion
                        content={<>
                            <ListItem.Content>
                                <ListItem.Title style={textStyle}>Allow Notifications</ListItem.Title>
                            </ListItem.Content>
                            <Switch
                                value={settings.notificationsEnabled}
                                onValueChange={(value) => updateSetting('notificationsEnabled', value)}
                                color={colors.link}
                            />
                        </>}
                        containerStyle={{ backgroundColor: colors.card, padding: 16 }}
                        isExpanded={settings.notificationsEnabled}
                        icon={<Icon name="bell-off" type="feather" size={30} color={colors.text}/>}
                        expandIcon={<Icon name="bell" type="feather" size={30} color={colors.text}/>}
                        noRotation bottomDivider>

                        {
                            notificationTypes.map((item, index) => (
                                <ListItem key={index}
                                          onPress={() => {}}
                                          containerStyle={{ backgroundColor: colors.card }}
                                          bottomDivider>
                                    <ListItem.Content>
                                        <ListItem.Title style={textStyle}>{item.title}</ListItem.Title>
                                    </ListItem.Content>
                                    <ListItem.Content right>
                                        <Switch color={colors.link}
                                                value={item.value}
                                                onValueChange={(value) => item.onPress(value)}/>
                                    </ListItem.Content>
                                </ListItem>
                            ))
                        }

                    </ListItem.Accordion>

                </View>

                <View className="w-full h-32"/>
            </ScrollView>
        </View>
    )
}