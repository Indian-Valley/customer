import AddressSheet from '@/src/components/address/AddressSheet'
import Button from '@/src/components/ui/Button'
import Card from '@/src/components/ui/Card'
import { ChoiceRow, ChoiceTile } from '@/src/components/ui/Choice'
import { addressText, addressTitle } from '@/src/utils/address'
import { useState } from 'react'
import { ActivityIndicator, StyleSheet, View } from 'react-native'

/** Delivery or collection, and where to. `addresses` is null while they load. */
export default function DeliveryChoice({ type, onType, addresses, address, onAddress, onAddressAdded }) {

    const [adding, setAdding] = useState(false)

    return (
        <Card title="How would you like it?">
            <View style={styles.choices}>
                <View style={styles.tiles} accessibilityRole="radiogroup">
                    <ChoiceTile icon="moped" title="Delivery" subtitle="To your door" selected={type === 'Delivery'} onPress={() => onType('Delivery')}/>
                    <ChoiceTile icon="food-takeout-box" title="Collection" subtitle="From the restaurant" selected={type === 'Collection'} onPress={() => onType('Collection')}/>
                </View>

                {type === 'Delivery' && (addresses === null? <ActivityIndicator/> : (<>
                    {addresses.map(item => (
                        <ChoiceRow key={item.id}
                                   icon="map-marker-outline"
                                   title={addressTitle(item)}
                                   subtitle={addressText(item)}
                                   selected={item.id === address?.id}
                                   onPress={() => onAddress(item.id)}/>
                    ))}
                    <Button small
                            variant="soft"
                            icon="plus"
                            title={addresses.length > 0? 'Add another address' : 'Add your address'}
                            onPress={() => setAdding(true)}/>
                </>))}
            </View>

            <AddressSheet visible={adding}
                          onClose={() => setAdding(false)}
                          onSaved={saved => {
                              setAdding(false)
                              onAddressAdded(saved)
                          }}/>
        </Card>
    )
}

const styles = StyleSheet.create({
    choices: { gap: 10 },
    tiles: { flexDirection: 'row', gap: 10 }
})
