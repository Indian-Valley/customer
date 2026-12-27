import { fonts } from '@/src/theme'
import { StyleSheet, Text, View } from 'react-native'

// Drawn three times, each a little further up and left, for a chunky cut-out look.
const LAYERS = [
    { color: '#2B4D17', offset: 0.085 },
    { color: '#5F9E1B', offset: 0.045 },
    { color: '#FFFFFF', offset: 0 }
]

export default function PunchLine({ text, size, center }) {
    return (
        <View style={styles.box}>
            {LAYERS.map(({ color, offset }, i) => {
                const isFront = i === LAYERS.length - 1
                return (
                    <Text key={color}
                          numberOfLines={1}
                          adjustsFontSizeToFit
                          maxFontSizeMultiplier={1}
                          accessibilityElementsHidden={!isFront}
                          importantForAccessibility={isFront? 'yes' : 'no'}
                          style={[styles.text, !isFront && styles.behind, {
                              color,
                              fontSize: size,
                              lineHeight: size * 1.3,
                              textAlign: center? 'center' : 'left',
                              transform: [{ translateX: size * offset }, { translateY: size * offset }]
                          }]}>
                        {text}
                    </Text>
                )
            })}
        </View>
    )
}

const styles = StyleSheet.create({
    box: { alignSelf: 'stretch' },
    text: { fontFamily: fonts.display },
    behind: { position: 'absolute', top: 0, left: 0, right: 0 }
})
