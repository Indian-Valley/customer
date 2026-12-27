import Button from '@/src/components/ui/Button'
import { useRouter } from 'expo-router'
import { StyleSheet, View } from 'react-native'

/** For guests: the two ways in, side by side. They share the width there is, or with `fill={false}` are only as wide as they need to be. */
export default function SignInButtons({ fill = true }) {
    const router = useRouter()
    const button = fill? styles.fill : styles.natural
    return (
        <View style={styles.buttons}>
            <Button title="Log in" style={button} onPress={() => router.push('/login')}/>
            <Button title="Sign up" variant="soft" style={button} onPress={() => router.push('/signup')}/>
        </View>
    )
}

const styles = StyleSheet.create({
    buttons: { flexDirection: 'row', gap: 12 },
    fill: { flex: 1 },
    natural: { minWidth: 132 }
})
