import LoadingButton from '../components/ui/LoadingButton'
import { info } from '@/src/constants'
import { useTheme } from '@/src/contexts/ThemeContext'
import { save, WELCOME_SEEN_KEY } from '@/src/storage'

import { Icon } from '@rneui/themed'
import { useRouter } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { useRef, useState } from 'react'
import { FlatList, Image, Pressable, StatusBar as RNStatusBar, Text, useWindowDimensions, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

// First-launch onboarding. Shown once to users who aren't signed in (see useAuthListener).
// Everything here is skippable: the menu can always be browsed as a guest.
const SLIDES = [
    {
        key: 'welcome',
        title: `Welcome to ${info.title}`,
        text: 'Browse our full menu and order for delivery or collection, straight from your phone.'
    },
    {
        key: 'tracking',
        icon: 'delivery-dining',
        title: 'Track Your Order Live',
        text: 'Get updates as your order is accepted, prepared and sent out for delivery.'
    },
    {
        key: 'rewards',
        icon: 'stars',
        title: 'Earn Valley Rewards',
        text: 'Create a free account to earn 10 points for every £1 you spend. Every 500 points gets you £5 off an order.'
    }
]

export default function WelcomeScreen() {

    const router = useRouter()
    const insets = useSafeAreaInsets()
    const { width, height } = useWindowDimensions()
    const { colors, textStyle, shadowStyle, backgroundStyle } = useTheme()

    const listRef = useRef(null)
    const [index, setIndex] = useState(0)
    const isLastSlide = index === SLIDES.length - 1

    // With a translucent status bar, Android can report a top inset of 0; fall back to its height.
    const topInset = Math.max(insets.top, RNStatusBar.currentHeight ?? 0)

    // Size of the curved header image, and the area the slide visuals sit in.
    const visualHeight = height * 0.45

    const goToSlide = i => {
        listRef.current?.scrollToIndex({ index: i, animated: true })
        setIndex(i)
    }

    // Leave onboarding for Home. Optionally open login/sign-up on top of it, so that
    // signing in (which dismisses those screens) lands on Home rather than back here.
    const finish = async (next) => {
        await save(WELCOME_SEEN_KEY, true)
        router.replace('/home')
        if (next) router.push(next)
    }

    const renderSlide = ({ item }) => (
        <View style={{ width }} className="flex-1">
            <View style={{ height: visualHeight }} className="items-center justify-center">
                {item.icon? (
                    <View style={[{ backgroundColor: colors.card }, shadowStyle]}
                          className="w-36 h-36 rounded-full items-center justify-center">
                        <Icon name={item.icon} type="material" size={80} color={colors.link}/>
                    </View>
                ) : (
                     <View style={{ width: width * 0.5, height: visualHeight * 0.8 }}>
                         <Image style={[{ flex: 1, width: undefined, height: undefined, objectFit: 'contain' }, shadowStyle]}
                                source={require('../../assets/images/logos/logo-green512.png')}/>
                     </View>
                 )}
            </View>

            <View className="px-8 pt-8">
                <Text style={textStyle} className="text-center font-extrabold text-3xl">{item.title}</Text>
                <Text style={textStyle} className="text-center mt-3 text-base opacity-80">{item.text}</Text>
            </View>
        </View>
    )

    return (
        <View style={backgroundStyle} className="flex-1">
            <StatusBar style="light" translucent={true}/>

            {/* Curved header image behind the slide visuals */}
            <View className="absolute overflow-hidden"
                  style={{
                      borderBottomStartRadius: width,
                      borderBottomEndRadius: width,
                      width: width * 2,
                      height: width * 2,
                      marginLeft: -(width / 2),
                      top: visualHeight - width * 2
                  }}>
                <Image style={{ flex: 1, width: undefined, height: undefined }}
                       source={require('../../assets/images/Header-image.png')}/>
            </View>

            <FlatList ref={listRef}
                      data={SLIDES}
                      keyExtractor={item => item.key}
                      renderItem={renderSlide}
                      horizontal
                      pagingEnabled
                      bounces={false}
                      showsHorizontalScrollIndicator={false}
                      getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
                      onMomentumScrollEnd={e => setIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
                      className="flex-1"/>

            {/* Skip */}
            {!isLastSlide && (
                // Position on a wrapper View: NativeWind ignores Pressable's style function when className is set.
                <View style={{ position: 'absolute', top: topInset + 8, right: 16 }}>
                    <Pressable onPress={() => finish()}
                               hitSlop={12}
                               style={({ pressed }) => ({
                                   opacity: pressed? 0.7 : 1,
                                   backgroundColor: 'rgba(0,0,0,0.4)',
                                   borderRadius: 999,
                                   paddingHorizontal: 16,
                                   paddingVertical: 8
                               })}>
                        <Text style={{ color: '#fff', fontWeight: '600' }}>Skip</Text>
                    </Pressable>
                </View>
            )}

            <View style={{ paddingBottom: insets.bottom + 8 }}>
                {/* Page dots */}
                <View className="flex-row justify-center items-center mb-2">
                    {SLIDES.map((slide, i) => (
                        <Pressable key={slide.key} onPress={() => goToSlide(i)} className="p-1">
                            <View style={{ width: i === index? 16 : 8, backgroundColor: colors.link, opacity: i === index? 1 : 0.35 }}
                                  className="h-2 rounded-full"/>
                        </Pressable>
                    ))}
                </View>

                {isLastSlide? (<>
                    <LoadingButton buttonStyle="mx-10"
                                   text="Create Account"
                                   onPress={() => finish('/signup')}
                                   shadow={true}/>

                    <View className="flex-row items-center justify-center">
                        <Text style={textStyle}>Already have an account?</Text>
                        <Pressable style={({ pressed }) => [{ opacity: pressed? 0.7 : 1.0 }]}
                                   onPress={() => finish('/login')}>
                            <Text style={{ color: colors.link }} className="font-semibold m-1">Log In</Text>
                        </Pressable>
                    </View>

                    <Pressable style={({ pressed }) => [{ opacity: pressed? 0.7 : 1.0 }]}
                               onPress={() => finish()}
                               className="items-center py-2">
                        <Text style={textStyle} className="font-semibold underline opacity-70">Continue as guest</Text>
                    </Pressable>
                </>) : (
                     <LoadingButton buttonStyle="mx-10"
                                    text="Next"
                                    onPress={() => goToSlide(index + 1)}
                                    shadow={true}/>
                 )}
            </View>
        </View>
    )
}
