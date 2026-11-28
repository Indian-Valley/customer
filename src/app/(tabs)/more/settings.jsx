import Header from '../../../components/ui/Header/Header'
import { useSettings } from '@/src/contexts/SettingsContext'
import { useTheme } from '@/src/contexts/ThemeContext'
import { Icon, Switch } from '@rneui/themed'

import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'

// ── Reusable toggle row ────────────────────────────────────────────────────
function ToggleRow({ label, subtitle, value, onValueChange, disabled, colors, textStyle }) {
    return (
        <View style={[styles.toggleRow, { borderBottomColor: colors.border + '18', opacity: disabled ? 0.45 : 1 }]}>
            <View style={styles.toggleTextWrap}>
                <Text style={[textStyle, styles.toggleLabel]}>{label}</Text>
                {subtitle && <Text style={[textStyle, styles.toggleSubtitle]}>{subtitle}</Text>}
            </View>
            <Switch
                color={colors.link}
                value={value}
                disabled={disabled}
                onValueChange={onValueChange}
            />
        </View>
    )
}

// ── Section label ──────────────────────────────────────────────────────────
function SectionLabel({ label, colors }) {
    return (
        <Text style={[styles.sectionLabel, { color: colors.defaultText }]}>{label}</Text>
    )
}

export default function SettingsScreen() {

    const { colors, textStyle, backgroundStyle, boxShadowStyle } = useTheme()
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
            title: 'Order Status',
            subtitle: 'Updates on your current orders',
            value: settings.notificationsOrderStatus,
            onPress: (value) => updateSetting('notificationsOrderStatus', value)
        },
        {
            title: 'Special Offers',
            subtitle: 'Deals and promotional offers',
            value: settings.notificationsOffers,
            onPress: (value) => updateSetting('notificationsOffers', value)
        },
        {
            title: 'Other',
            subtitle: 'General app notifications',
            value: settings.notificationsOther,
            onPress: (value) => updateSetting('notificationsOther', value)
        }
    ]

    return (
        <View style={backgroundStyle} className="flex-1">
            <Header title="Settings" hasBack={true} padding={4}/>

            <ScrollView showsVerticalScrollIndicator={false}
                         contentContainerStyle={{ paddingBottom: 40 }}>

                {/* ── Appearance ── */}
                <View>
                    <SectionLabel label="APPEARANCE" colors={colors} />
                    <View style={[{ backgroundColor: colors.card }, boxShadowStyle, styles.card]}>
                        <ToggleRow
                            label="Follow System Theme"
                            subtitle="Match your device's appearance"
                            value={settings.followSystemTheme}
                            onValueChange={(value) => updateSetting('followSystemTheme', value)}
                            colors={colors}
                            textStyle={textStyle}
                        />
                        <ToggleRow
                            label="Dark Mode"
                            subtitle="Use a darker colour scheme"
                            value={settings.darkMode}
                            disabled={settings.followSystemTheme}
                            onValueChange={(value) => updateSetting('darkMode', value)}
                            colors={colors}
                            textStyle={textStyle}
                        />
                    </View>
                </View>

                {/* ── Notifications ── */}
                <View>
                    <SectionLabel label="NOTIFICATIONS" colors={colors} />
                    <View style={[{ backgroundColor: colors.card }, boxShadowStyle, styles.card]}>
                        <ToggleRow
                            label="Allow Notifications"
                            subtitle="Master toggle for all notifications"
                            value={settings.notificationsEnabled}
                            onValueChange={(value) => updateSetting('notificationsEnabled', value)}
                            colors={colors}
                            textStyle={textStyle}
                        />
                        {settings.notificationsEnabled && (
                            <View style={[styles.subSection, { backgroundColor: colors.link + '08' }]}>
                                <View style={styles.subSectionHeader}>
                                    <Icon name="tune" type="material" size={16} color={colors.link} />
                                    <Text style={[textStyle, styles.subSectionTitle]}>Notification Types</Text>
                                </View>
                                {notificationTypes.map((item, index) => (
                                    <ToggleRow
                                        key={index}
                                        label={item.title}
                                        subtitle={item.subtitle}
                                        value={item.value}
                                        onValueChange={(value) => item.onPress(value)}
                                        colors={colors}
                                        textStyle={textStyle}
                                    />
                                ))}
                            </View>
                        )}
                    </View>
                </View>

                {/* ── General ── */}
                <View>
                    <SectionLabel label="GENERAL" colors={colors} />
                    <View style={[{ backgroundColor: colors.card }, boxShadowStyle, styles.card]}>
                        <TouchableOpacity
                            onPress={onReset}
                            activeOpacity={0.6}
                            style={styles.resetRow}>
                            <View style={[styles.resetIconWrap, { backgroundColor: colors.danger + '18' }]}>
                                <Icon name="refresh-cw" type="feather" size={18} color={colors.danger} />
                            </View>
                            <View style={styles.resetTextWrap}>
                                <Text style={[textStyle, styles.resetLabel]}>Reset Settings</Text>
                                <Text style={[styles.resetSubtitle, { color: colors.danger }]}>Restore all defaults</Text>
                            </View>
                            <Icon name="chevron-right" type="material" size={20} color={colors.border} />
                        </TouchableOpacity>
                    </View>
                </View>

            </ScrollView>
        </View>
    )
}

const styles = StyleSheet.create({
    card: {
        marginHorizontal: 16,
        borderRadius: 20,
        overflow: 'hidden',
    },
    sectionLabel: {
        fontSize: 12,
        fontWeight: '700',
        letterSpacing: 1,
        marginHorizontal: 20,
        marginTop: 24,
        marginBottom: 8,
    },

    // Toggle row
    toggleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 15,
        borderBottomWidth: 1,
    },
    toggleTextWrap: {
        flex: 1,
        marginRight: 12,
    },
    toggleLabel: {
        fontSize: 15,
        fontWeight: '600',
    },
    toggleSubtitle: {
        fontSize: 12,
        opacity: 0.5,
        marginTop: 1,
    },

    // Sub-section (notification types)
    subSection: {
        paddingTop: 4,
    },
    subSectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 16,
        paddingTop: 12,
        paddingBottom: 4,
    },
    subSectionTitle: {
        fontSize: 12,
        fontWeight: '700',
        opacity: 0.6,
    },

    // Reset row
    resetRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        paddingHorizontal: 16,
        paddingVertical: 15,
    },
    resetIconWrap: {
        width: 40,
        height: 40,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    resetTextWrap: {
        flex: 1,
    },
    resetLabel: {
        fontSize: 15,
        fontWeight: '600',
    },
    resetSubtitle: {
        fontSize: 12,
        marginTop: 1,
    },
})