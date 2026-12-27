import SignInButtons from '@/src/components/auth/SignInButtons'
import Button from '@/src/components/ui/Button'
import Card from '@/src/components/ui/Card'
import { IconTile } from '@/src/components/ui/Icon'
import Text from '@/src/components/ui/Text'
import { useAuth } from '@/src/contexts/AuthContexts'
import { useTheme } from '@/src/contexts/ThemeContext'
import { tick } from '@/src/utils/haptics'
import { useRouter } from 'expo-router'
import { Pressable, StyleSheet, View } from 'react-native'
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated'

const REWARD = 500 // points, for £5 off

/** How many points a customer has, and how far they are from their next £5. */
export default function Points() {

    const { colors } = useTheme()
    const { user } = useAuth()
    const router = useRouter()

    const isGuest = !user?.customer_id
    const balance = user?.points_balance ?? 0
    const towardsNext = balance % REWARD
    const ready = Math.floor(balance / REWARD) * 5

    return (
        <Card style={styles.fill}>
            <View style={styles.content}>
                <View style={styles.balance}>
                    <Star/>
                    <View style={styles.fill}>
                        <Text variant="eyebrow">Valley Rewards</Text>
                        <Text variant="display" numberOfLines={1} adjustsFontSizeToFit style={styles.number}>
                            {balance.toLocaleString('en-GB')} points
                        </Text>
                    </View>
                </View>

                {isGuest? (<>
                    <Text tone="muted">Create a free account and you'll earn points on every order you place.</Text>
                    <SignInButtons/>
                </>) : (<>
                    <View style={styles.progress}>
                        <View style={[styles.track, { backgroundColor: colors.field }]}
                              accessibilityRole="progressbar"
                              accessibilityLabel={`${towardsNext} of ${REWARD} points towards your next £5`}>
                            <View style={[styles.bar, { width: `${towardsNext / REWARD * 100}%`, backgroundColor: colors.star }]}/>
                        </View>
                        <Text tone="muted">
                            {ready > 0? `You have £${ready} off waiting for you at checkout. ` : ''}
                            {REWARD - towardsNext} points to your next £5.
                        </Text>
                    </View>
                    <Button title="Points history" icon="history" variant="soft" onPress={() => router.push('/offers/transactions')}/>
                </>)}
            </View>
        </Card>
    )
}

/** Spins when it's tapped, for no reason at all. */
function Star() {
    const turns = useSharedValue(0)
    const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${turns.value * 360}deg` }] }))
    const spin = () => {
        tick()
        turns.value = withSpring(Math.round(turns.value) + 1, { duration: 900, dampingRatio: 0.55 })
    }
    return (
        <Pressable accessible={false} onPress={spin}>
            <Animated.View style={style}><IconTile name="star-circle" tone="gold" size={64}/></Animated.View>
        </Pressable>
    )
}

const styles = StyleSheet.create({
    fill: { flex: 1 },
    content: { flex: 1, gap: 18, justifyContent: 'space-between' },
    balance: { flexDirection: 'row', alignItems: 'center', gap: 16 },
    number: { fontSize: 32, lineHeight: 42 },
    progress: { gap: 10 },
    track: { height: 12, borderRadius: 6, overflow: 'hidden' },
    bar: { height: 12, borderRadius: 6 }
})
