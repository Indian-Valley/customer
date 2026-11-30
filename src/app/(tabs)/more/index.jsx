import Header from '../../../components/ui/Header/Header'
import { MenuRow, SectionLabel } from '@/src/components/settings/MenuRow'
import { info } from '@/src/constants'
import { useAuth } from '@/src/contexts/AuthContexts'
import { useTheme } from '@/src/contexts/ThemeContext'
import { Icon } from '@rneui/themed'

import { useRouter } from 'expo-router'
import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native'

const pkg = require('@/package.json')


// ── Section label ──────────────────────────────────────────────────────────


export default function MoreScreen() {

    const navigation = useRouter()
    const { colors, textStyle, backgroundStyle, boxShadowStyle } = useTheme()
    const { user } = useAuth()
    const isGuest = !user?.customer_id

    return (
        <View style={backgroundStyle} className="flex-1">
            <Header title="More" showAccount={true}/>

            <ScrollView showsVerticalScrollIndicator={false}
                        contentContainerStyle={{ paddingBottom: 40 }}>

                {/* ── Account & Settings ── */}
                <View>
                    <SectionLabel label="SETTINGS" colors={colors}/>
                    <View style={[{ backgroundColor: colors.card }, boxShadowStyle, styles.card]}>
                        <MenuRow icon="person-outline"
                                 label={isGuest? 'Log In or Sign Up' : 'Account'}
                                 subtitle={isGuest? 'Order, track deliveries & earn rewards' : 'Manage your profile & details'}
                                 onPress={() => isGuest? navigation.push('/login') : navigation.navigate('/more/account')}
                                 colors={colors}
                                 textStyle={textStyle}/>
                        <MenuRow icon="settings"
                                 label="App Settings"
                                 subtitle="Theme, notifications & more"
                                 onPress={() => navigation.push('/more/settings')}
                                 colors={colors}
                                 textStyle={textStyle}/>
                    </View>
                </View>

                {/* ── Orders & Rewards ── */}
                <View>
                    <SectionLabel label="ORDERS & REWARDS" colors={colors}/>
                    <View style={[{ backgroundColor: colors.card }, boxShadowStyle, styles.card]}>
                        <MenuRow icon="history"
                                 label="Order History"
                                 subtitle="View & reorder past meals"
                                 onPress={() => isGuest? navigation.push('/login') : navigation.navigate('/more/order-history')}
                                 colors={colors}
                                 textStyle={textStyle}/>
                        <MenuRow icon="emoji-events"
                                 label="Rewards Program"
                                 subtitle="Earn points on every order"
                                 onPress={() => navigation.navigate('/offers')}
                                 colors={colors}
                                 textStyle={textStyle}/>
                    </View>
                </View>

                {/* ── About & Legal ── */}
                <View>
                    <SectionLabel label="ABOUT & LEGAL" colors={colors}/>
                    <View style={[{ backgroundColor: colors.card }, boxShadowStyle, styles.card]}>
                        <MenuRow icon="star-outline"
                                 label="Rate Us"
                                 subtitle="Love Indian Valley? Let us know!"
                                 onPress={() => {Linking.openURL(info.reviewLink)}}
                                 colors={colors}
                                 textStyle={textStyle}
                                 trailing={<Icon name="open-in-new" type="material" size={18} color={colors.border}/>}/>
                        <MenuRow
                            icon="rate-review"
                            label="Leave Feedback"
                            subtitle="Help us improve your experience"
                            onPress={() => Linking.openURL(`mailto:${info.email}?subject=Feedback&body=Description`)}
                            colors={colors}
                            textStyle={textStyle}
                        />
                        <MenuRow
                            icon="shield"
                            iconType="feather"
                            label="Privacy Policy"
                            onPress={() => {Linking.openURL(info.privacyPolicy)}}
                            colors={colors}
                            textStyle={textStyle}
                            trailing={<Icon name="open-in-new" type="material" size={18} color={colors.border}/>}
                        />
                        <MenuRow
                            icon="file-text"
                            iconType="feather"
                            label="Terms & Conditions"
                            onPress={() => {Linking.openURL(info.termsAndConditions)}}
                            colors={colors}
                            textStyle={textStyle}
                            trailing={<Icon name="open-in-new" type="material" size={18} color={colors.border}/>}
                        />
                    </View>
                </View>

                {/* ── Version ── */}
                <View>
                    <Text style={[styles.versionText, { color: colors.defaultText }]}>
                        {info.title} • v{pkg.version} • © {info.year}
                    </Text>
                </View>

            </ScrollView>
        </View>
    )
}

const styles = StyleSheet.create({
    card: {
        marginHorizontal: 16,
        borderRadius: 20,
        overflow: 'hidden'
    },

    // Version
    versionText: {
        fontSize: 12,
        textAlign: 'center',
        marginTop: 28,
        opacity: 0.5
    }
})