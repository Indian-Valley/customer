import { useTheme } from '@/src/contexts/ThemeContext'
import { LinearGradient } from 'expo-linear-gradient'
import { useRouter } from 'expo-router'
import { Image, Pressable, StyleSheet, Text, View } from 'react-native'

export default function ItemCard({ item }) {
    const navigation = useRouter()
    const { colors, shadowStyle } = useTheme()

    return (
        <Pressable onPress={() => navigation.navigate(item.navTo)}>
            <View style={[{ backgroundColor: colors.card }, shadowStyle, styles.card]}>
                <View style={styles.imageWrap}>
                    <Image style={styles.image} source={item.image}/>
                    <LinearGradient
                        colors={['transparent', 'rgba(0,0,0,0.4)']}
                        style={styles.imageOverlay} />
                </View>
                <View style={styles.textWrap}>
                    <Text style={[{ color: colors.text }, styles.name]}>{item.name}</Text>
                    <Text style={[{ color: colors.text }, styles.description]} numberOfLines={2}>{item.description}</Text>
                </View>
            </View>
        </Pressable>
    )
}

const styles = StyleSheet.create({
    card: {
        width: 240,
        borderRadius: 20,
        overflow: 'hidden',
    },
    imageWrap: {
        position: 'relative',
    },
    image: {
        height: 140,
        width: 240,
    },
    imageOverlay: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 50,
    },
    textWrap: {
        paddingHorizontal: 14,
        paddingTop: 10,
        paddingBottom: 14,
    },
    name: {
        fontSize: 16,
        fontWeight: '700',
        marginBottom: 3,
    },
    description: {
        fontSize: 12,
        opacity: 0.6,
        lineHeight: 16,
    },
})
