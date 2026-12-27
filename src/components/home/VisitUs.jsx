import Row, { Divided } from '@/src/components/ui/Row'
import Text from '@/src/components/ui/Text'
import { info } from '@/src/constants'
import { useTheme } from '@/src/contexts/ThemeContext'
import { callRestaurant, openLink } from '@/src/utils/links'
import { Image, StyleSheet, View } from 'react-native'

const { line2, town, postcode } = info.location.address

/** The restaurant: photo, opening hours, address and phone. `sideways` puts the photo on the left. */
export default function VisitUs({ sideways = false }) {

    const { cardStyle } = useTheme()

    return (
        <View style={[cardStyle, styles.card, sideways && styles.sideways]}>
            <Image source={require('@/assets/images/indian-valley-restaurant.jpg')}
                   resizeMode="cover"
                   accessibilityLabel="The front of the restaurant"
                   style={sideways? styles.photoBeside : styles.photo}/>
            <View style={sideways && styles.fill}>
                <View style={styles.about}>
                    <Text variant="title">Visit us</Text>
                    <Text tone="muted">{info.description}</Text>
                </View>
                <Divided>
                    <Row icon="clock-outline" title="Opening hours" subtitle={info.openingHoursDescription}/>
                    <Row icon="map-marker-outline"
                         title={line2}
                         subtitle={`${town}, ${postcode}`}
                         external
                         onPress={() => openLink(info.mapsLink)}/>
                    <Row icon="phone-outline" title={info.phone} subtitle="Call us" external onPress={callRestaurant}/>
                </Divided>
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    fill: { flex: 1 },
    card: { overflow: 'hidden', paddingBottom: 4 },
    sideways: { flexDirection: 'row', paddingBottom: 0 },
    photo: { width: '100%', height: undefined, aspectRatio: 1.9 },
    photoBeside: { width: '44%', height: '100%' },
    about: { gap: 4, padding: 16, paddingBottom: 8 }
})
