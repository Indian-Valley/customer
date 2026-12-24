import { useTheme } from 'src/contexts/ThemeContext'
import { Icon } from '@rneui/themed'
import { useRouter } from 'expo-router'
import { TouchableOpacity } from 'react-native'

export default function BackButton({ backPress }) {

    const navigation = useRouter()
    const { colors, shadowStyle } = useTheme()

    const onPress = (backPress !== undefined)
        ? backPress
        : () => {
            if (navigation.canGoBack()) {
                navigation.back()
            } else {
                if (navigation.canDismiss()) navigation.dismissAll()
                navigation.replace('/home')
            }
        }

    return (
        <TouchableOpacity onPress={() => { onPress() }}
                          style={[{ backgroundColor: colors.link }, shadowStyle]}
                          className="z-10 m-4 w-10 h-10 rounded-full items-center justify-center">
            <Icon name="chevron-left" type="material" size={20} color={colors.linkText}/>
        </TouchableOpacity>
    )
}