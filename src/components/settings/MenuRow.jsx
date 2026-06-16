import { Icon } from '@rneui/themed'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'

export function SectionLabel({ label, colors }) {
    return (
        <Text style={[styles.sectionLabel, { color: colors.defaultText }]}>{label}</Text>
    )
}

export function MenuRow({ icon, iconType = 'material', label, subtitle, onPress, colors, textStyle, trailing }) {
    return (
        <TouchableOpacity
            onPress={onPress}
            activeOpacity={0.6}
            style={[styles.menuRow, { borderBottomColor: colors.border + '18' }]}>
            <View style={[styles.menuIconWrap, { backgroundColor: colors.link + '15' }]}>
                <Icon name={icon} type={iconType} size={20} color={colors.link}/>
            </View>
            <View style={styles.menuTextWrap}>
                <Text style={[textStyle, styles.menuLabel]}>{label}</Text>
                {subtitle && <Text style={[textStyle, styles.menuSubtitle]}>{subtitle}</Text>}
            </View>
            {trailing || <Icon name="chevron-right" type="material" size={20} color={colors.border}/>}
        </TouchableOpacity>
    )
}


const styles = StyleSheet.create({
    sectionLabel: {
        fontSize: 12,
        fontWeight: '700',
        letterSpacing: 1,
        marginHorizontal: 20,
        marginTop: 24,
        marginBottom: 8
    },

    // Menu row
    menuRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        paddingHorizontal: 16,
        paddingVertical: 15,
        borderBottomWidth: 1
    },
    menuIconWrap: {
        width: 40,
        height: 40,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center'
    },
    menuTextWrap: {
        flex: 1
    },
    menuLabel: {
        fontSize: 15,
        fontWeight: '600'
    },
    menuSubtitle: {
        fontSize: 12,
        opacity: 0.5,
        marginTop: 1
    },

})