import { useAuth } from '@/src/contexts/AuthContexts'
import { useTheme } from '@/src/contexts/ThemeContext'
import { numCartItems, selectCartTotal } from '@/src/slices/cartSlice'
import FontAwesome from '@expo/vector-icons/FontAwesome'
import { useRouter } from 'expo-router'
import { Alert, Animated, Text, TouchableOpacity, useAnimatedValue, View } from 'react-native'
import { useSelector } from 'react-redux'


export default function CartIcon() {

    const { colors } = useTheme()
    const { user } = useAuth()
    const navigation = useRouter()

    const totalCartItems = useSelector(numCartItems)
    const cartTotal = useSelector(selectCartTotal)

    const fadeAnim = useAnimatedValue(0)

    const fadeIn = () => {
        Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 200,
            useNativeDriver: true
        }).start()
    }

    const fadeOut = () => {
        Animated.timing(fadeAnim, {
            toValue: 0,
            duration: 200,
            useNativeDriver: true
        }).start()
    }

    if (!totalCartItems) {
        fadeOut()
    } else {
        fadeIn()
    }

    return (
        <Animated.View style={{ opacity: fadeAnim }} className="absolute bottom-4 w-full px-4 z-50">

            <TouchableOpacity
                onPress={() => {
                    if (!user?.customer_id) {
                        // Ordering is account-based; browsing and building a basket are not.
                        // The basket lives in Redux, so it survives the trip through login/sign-up.
                        Alert.alert('Sign in to order', 'Log in or create an account to place your order. Your basket will be saved.', [
                            { text: 'Cancel', style: 'cancel' },
                            { text: 'Create Account', onPress: () => navigation.push('/signup') },
                            { text: 'Log In', onPress: () => navigation.push('/login') }
                        ])
                        return
                    }
                    navigation.push('/order/checkout')
                }}
                style={{
                    backgroundColor: colors.link,
                    shadowColor: colors.primary,
                    shadowOffset: { width: 0, height: 5 },
                    shadowOpacity: 0.7,
                    shadowRadius: 20,
                    elevation: 4
                }}
                className="flex-row justify-between items-center rounded-full p-2 px-6">

                <View className="flex-row gap-3 items-center">
                    <FontAwesome name="shopping-bag" size={22} color={colors.linkText}/>
                    <Text style={{ color: colors.linkText }} className="font-bold text-lg">View Order</Text>
                </View>

                <Text style={{ color: colors.linkText }}
                      className="text-lg font-extrabold">{`£${cartTotal.toFixed(2)}`}</Text>
            </TouchableOpacity>
        </Animated.View>
    )
}