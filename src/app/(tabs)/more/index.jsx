import SignInButtons from '@/src/components/auth/SignInButtons'
import SecretTaps from '@/src/components/fun/SecretTaps'
import Card from '@/src/components/ui/Card'
import Group from '@/src/components/ui/Group'
import Icon from '@/src/components/ui/Icon'
import Row from '@/src/components/ui/Row'
import Screen from '@/src/components/ui/Screen'
import Text from '@/src/components/ui/Text'
import { info } from '@/src/constants'
import { useAuth } from '@/src/contexts/AuthContexts'
import { useLayout, WIDE_PAGE } from '@/src/contexts/LayoutContext'
import { useTheme } from '@/src/contexts/ThemeContext'
import { callRestaurant, emailRestaurant, openLink } from '@/src/utils/links'
import { tellSecret } from '@/src/utils/surprises'

import { useRouter } from 'expo-router'
import { Pressable, StyleSheet, View } from 'react-native'

const pkg = require('@/package.json')

export default function MoreScreen() {

    const router = useRouter()
    const { wide } = useLayout()
    const { user } = useAuth()
    const isGuest = !user?.customer_id

    const you = (<>
        {isGuest? (
            <Card icon="account-outline" title="Sign in" subtitle="Track your orders and earn rewards">
                <SignInButtons/>
            </Card>
        ) : <Profile user={user}/>}
        <Group title="Orders and rewards">
            <Row icon="history" title="Order history" subtitle="See past orders and order them again" onPress={() => isGuest? router.push('/login') : router.navigate('/more/order-history')}/>
            <Row icon="star-circle" tone="gold" title="Offers and rewards" subtitle="Earn points on every order" onPress={() => router.navigate('/offers')}/>
        </Group>
        <Group title="App">
            <Row icon="cog-outline" title="Settings" subtitle="Appearance and notifications" onPress={() => router.navigate('/more/settings')}/>
        </Group>
    </>)

    const us = (<>
        <Group title="Get in touch">
            <Row icon="phone-outline" title="Call us" subtitle={info.phone} external onPress={callRestaurant}/>
            <Row icon="message-text-outline" title="Send feedback" subtitle="Tell us how we did" external onPress={() => emailRestaurant('Feedback')}/>
            <Row icon="star-outline" title="Rate us" subtitle="Leave a review on Google" external onPress={() => openLink(info.reviewLink)}/>
        </Group>
        <Group title="Legal">
            <Row icon="shield-check-outline" title="Privacy policy" external onPress={() => openLink(info.privacyPolicy)}/>
            <Row icon="file-document-outline" title="Terms and conditions" external onPress={() => openLink(info.termsAndConditions)}/>
        </Group>
    </>)

    return (
        <Screen title="More" maxWidth={wide? WIDE_PAGE : 640} contentStyle={styles.page}>
            {wide? (
                <View style={styles.columns}>
                    <View style={styles.column}>{you}</View>
                    <View style={styles.column}>{us}</View>
                </View>
            ) : (<>{you}{us}</>)}
            <SecretTaps times={7} onFound={tellSecret} style={styles.version}>
                <Text variant="caption" center>{info.title} · Version {pkg.version} · © {info.year}</Text>
            </SecretTaps>
        </Screen>
    )
}

function Profile({ user }) {

    const router = useRouter()
    const { colors, cardStyle } = useTheme()

    const names = [user.first_names, user.last_name].filter(Boolean)
    const initials = names.map(name => name.trim()[0]).join('').toUpperCase()

    return (
        <Pressable onPress={() => router.navigate('/more/account')}
                   accessibilityRole="button"
                   accessibilityLabel="Your account"
                   style={({ pressed }) => [cardStyle, styles.profile, { opacity: pressed? 0.6 : 1 }]}>
            <View style={[styles.avatar, { backgroundColor: colors.link }]}>
                <Text variant="title" tone="onFill" maxFontSizeMultiplier={1}>{initials || '?'}</Text>
            </View>
            <View style={styles.fill}>
                <Text variant="heading" numberOfLines={1}>{names.join(' ') || 'Your account'}</Text>
                <Text variant="small" numberOfLines={1}>{user.email}</Text>
                <Text variant="small" tone="accent" style={styles.manage}>Manage your account</Text>
            </View>
            <Icon name="chevron-right" color={colors.muted}/>
        </Pressable>
    )
}

const styles = StyleSheet.create({
    fill: { flex: 1 },
    page: { gap: 24 },
    columns: { flexDirection: 'row', gap: 24 },
    column: { flex: 1, gap: 24 },
    profile: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16 },
    avatar: { width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center' },
    manage: { marginTop: 2, fontWeight: '600' },
    version: { paddingVertical: 12 }
})
