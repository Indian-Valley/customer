import { useEffect, useRef } from 'react'
import { Pressable, Animated } from 'react-native'

export default function Indicator({ isFocused = false, onPress }) {

    const animValue = useRef(new Animated.Value(isFocused ? 1 : 0)).current;

    useEffect(() => {
        Animated.timing(animValue, {
            toValue: isFocused ? 1 : 0,
            duration: 200,
            useNativeDriver: false, // Layout properties (width) use JS driver
        }).start();
    }, [isFocused]);

    // Interpolate values
    const width = animValue.interpolate({
        inputRange: [0, 1],
        outputRange: [8, 16],
    });

    const opacity = animValue.interpolate({
        inputRange: [0, 1],
        outputRange: [0.4, 1],
    });

    return (
        <Pressable onPress={onPress} className='p-1'>
            <Animated.View style={{ width, opacity }}
                className="h-2 bg-white rounded-full"/>
        </Pressable>
    )
}