import { useFonts } from 'expo-font'

export default function useAppFonts() {
    const [loaded, error] = useFonts({
        ShantellSans: require('@/assets/fonts/ShantellSans-Regular.ttf'),
        ShantellSansExtraBold: require('@/assets/fonts/ShantellSans-ExtraBold.ttf'),
        caligula: require('@/assets/fonts/caligula.ttf'),
        BebasNeue: require('@/assets/fonts/BebasNeue.otf'),
    })

    return loaded
}