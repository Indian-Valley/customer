import ApiManager from '@/src/apiManager/apiManager'
import AddressSheet from '@/src/components/address/AddressSheet'
import Button, { IconButton } from '@/src/components/ui/Button'
import Card from '@/src/components/ui/Card'
import { Empty, Loading } from '@/src/components/ui/Feedback'
import { IconTile } from '@/src/components/ui/Icon'
import Screen from '@/src/components/ui/Screen'
import Text from '@/src/components/ui/Text'
import { useAuth } from '@/src/contexts/AuthContexts'
import { useTheme } from '@/src/contexts/ThemeContext'
import { addressText, addressTitle } from '@/src/utils/address'
import { CANCEL, showDialog } from '@/src/utils/dialog'

import { useCallback, useEffect, useState } from 'react'
import { StyleSheet, View } from 'react-native'

export default function DeliveryAddressScreen() {

    const { user, updateUserData } = useAuth()
    const customerId = user?.customer_id

    const [addresses, setAddresses] = useState(null) // null until loaded
    const [failed, setFailed] = useState(false)
    const [sheet, setSheet] = useState({ open: false })

    const load = useCallback(async () => {
        if (!customerId) return
        setFailed(false)
        try {
            const res = await ApiManager.getCustomerAddress(customerId)
            if (!res.success) throw new Error(res.error)
            setAddresses(res.data)
        } catch (err) {
            console.log('Failed to load addresses', err)
            setFailed(true)
        }
    }, [customerId])

    useEffect(() => { load() }, [load])

    const remove = async address => {
        const isDefault = address.id === user.default_address
        try {
            const res = await ApiManager.deleteAddress(customerId, { ...address, is_default: isDefault })
            if (!res.success) throw new Error(res.error)
            setAddresses(current => current.filter(({ id }) => id !== address.id))
            if (isDefault) updateUserData({ default_address: null })
        } catch (err) {
            console.log('Failed to delete address', err)
            showDialog({ icon: 'alert-circle-outline', tone: 'danger', title: 'We couldn\'t delete that address', text: 'Please try again.' })
        }
    }

    const confirmRemove = address => showDialog({
        icon: 'map-marker-remove-outline',
        tone: 'danger',
        title: 'Delete this address?',
        text: addressTitle(address),
        actions: [{ title: 'Delete', variant: 'danger', onPress: () => remove(address) }, CANCEL]
    })

    const add = () => setSheet({ open: true })

    return (
        <Screen title="Delivery addresses"
                hasBack
                right={addresses?.length > 0 && <IconButton name="plus" label="Add an address" onPress={add}/>}>
            {failed? (
                <Empty icon="wifi-off" title="We couldn't load your addresses" action={{ title: 'Try again', onPress: load }}/>
            ) : addresses === null? (
                <Loading/>
            ) : addresses.length === 0? (
                <Empty icon="map-marker-plus"
                       title="No saved addresses"
                       text="Save your address and we'll have it ready when you order."
                       action={{ title: 'Add an address', icon: 'plus', onPress: add }}/>
            ) : addresses.map(address => (
                <Address key={address.id}
                         address={address}
                         isDefault={address.id === user.default_address}
                         onEdit={() => setSheet({ open: true, address })}
                         onDelete={() => confirmRemove(address)}/>
            ))}

            <AddressSheet visible={sheet.open}
                          address={sheet.address}
                          onClose={() => setSheet(current => ({ ...current, open: false }))}
                          onSaved={() => {
                              setSheet(current => ({ ...current, open: false }))
                              load()
                          }}/>
        </Screen>
    )
}

function Address({ address, isDefault, onEdit, onDelete }) {
    const { colors } = useTheme()
    return (
        <Card>
            <View style={styles.address}>
                <IconTile name="map-marker-outline"/>
                <View style={styles.words}>
                    <View style={styles.title}>
                        <Text variant="heading" style={styles.name}>{addressTitle(address)}</Text>
                        {isDefault && (
                            <View style={[styles.default, { backgroundColor: colors.accentSoft }]}>
                                <Text variant="caption" tone="accent" style={styles.defaultText}>Default</Text>
                            </View>
                        )}
                    </View>
                    <Text variant="small">{addressText(address)}</Text>
                    {address.delivery_notes && <Text variant="small">“{address.delivery_notes}”</Text>}
                </View>
            </View>
            <View style={styles.actions}>
                <Button small variant="soft" icon="pencil-outline" title="Edit" style={styles.action} onPress={onEdit}/>
                <Button small variant="danger" icon="trash-can-outline" title="Delete" style={styles.action} onPress={onDelete}/>
            </View>
        </Card>
    )
}

const styles = StyleSheet.create({
    address: { flexDirection: 'row', gap: 12 },
    words: { flex: 1, gap: 2 },
    title: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    name: { flexShrink: 1 },
    default: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
    defaultText: { fontWeight: '700' },
    actions: { flexDirection: 'row', gap: 10, marginTop: 14 },
    action: { flex: 1 }
})
