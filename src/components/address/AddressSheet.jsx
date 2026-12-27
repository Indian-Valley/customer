import ApiManager from '@/src/apiManager/apiManager'
import Button from '@/src/components/ui/Button'
import Field from '@/src/components/ui/Field'
import Sheet from '@/src/components/ui/Sheet'
import Toggle from '@/src/components/ui/Toggle'
import Text from '@/src/components/ui/Text'
import { useAuth } from '@/src/contexts/AuthContexts'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

const tidy = value => value.trim().replace(/\s+/g, ' ')

/** Adds an address, or edits `address` if there is one. `onSaved` gets the saved address. */
export default function AddressSheet({ visible, address, onClose, onSaved }) {
    return (
        <Sheet title={address? 'Edit address' : 'Add an address'} visible={visible} onClose={onClose}>
            <AddressForm key={address?.id} address={address} onSaved={onSaved}/>
        </Sheet>
    )
}

function AddressForm({ address, onSaved }) {

    const { user, updateUserData } = useAuth()
    const alreadyDefault = address !== undefined && user.default_address === address.id

    const [values, setValues] = useState({
        line1: address?.line1 ?? '',
        line2: address?.line2 ?? '',
        town: address?.town ?? '',
        postcode: address?.postcode ?? '',
        label: address?.label ?? '',
        delivery_notes: address?.delivery_notes ?? ''
    })
    const [isDefault, setIsDefault] = useState(alreadyDefault)
    const [errors, setErrors] = useState({})
    const [saving, setSaving] = useState(false)

    const field = name => ({
        value: values[name],
        error: errors[name],
        onChangeText: text => {
            setValues(current => ({ ...current, [name]: text }))
            setErrors(current => ({ ...current, [name]: undefined, form: undefined }))
        }
    })

    const save = async () => {
        const details = Object.fromEntries(Object.entries(values).map(([name, value]) => [name, tidy(value)]))
        details.postcode = details.postcode.toUpperCase()

        const missing = {}
        if (!details.line1) missing.line1 = 'Enter your house number and street'
        if (!details.town) missing.town = 'Enter your town'
        if (!details.postcode) missing.postcode = 'Enter your postcode'
        setErrors(missing)
        if (Object.keys(missing).length > 0) return

        setSaving(true)
        try {
            const res = address?
                await ApiManager.updateCustomerAddress({ id: address.id, ...details, is_default: isDefault }) :
                await ApiManager.addCustomerAddress(user.customer_id, { ...details, is_default: isDefault })
            if (!res.success) {
                // The server only delivers to certain postcodes, and says so.
                setErrors(/deliver here/.test(res.error)? { postcode: res.error } : { form: res.error })
                return
            }
            if (isDefault) updateUserData({ default_address: res.data.id })
            onSaved(res.data)
        } catch (err) {
            console.log('Failed to save address', err)
            setErrors({ form: 'We couldn\'t save your address. Please check your connection and try again.' })
        } finally {
            setSaving(false)
        }
    }

    return (<>
        <Field label="House number and street" autoComplete="address-line1" textContentType="streetAddressLine1" autoCapitalize="words" {...field('line1')}/>
        <Field label="Flat, building or area" optional autoComplete="address-line2" textContentType="streetAddressLine2" autoCapitalize="words" {...field('line2')}/>
        <View style={styles.pair}>
            <Field label="Town" autoComplete="postal-address-locality" textContentType="addressCity" autoCapitalize="words" style={styles.town} {...field('town')}/>
            <Field label="Postcode" autoComplete="postal-code" textContentType="postalCode" autoCapitalize="characters" autoCorrect={false} style={styles.postcode} {...field('postcode')}/>
        </View>
        <Field label="Directions for the driver" optional placeholder="The bell is broken, please knock" multiline maxLength={250} {...field('delivery_notes')}/>
        <Field label="Name for this address" optional placeholder="Home, Work..." autoCapitalize="words" maxLength={40} {...field('label')}/>

        {alreadyDefault?
            <Text variant="small" style={styles.note}>This is your default address.</Text> :
            <View style={styles.note}><Toggle title="Use this address by default" value={isDefault} onValueChange={setIsDefault}/></View>}

        {errors.form && <Text variant="small" tone="danger">{errors.form}</Text>}
        <Button title="Save address" loading={saving} onPress={save}/>
    </>)
}

const styles = StyleSheet.create({
    pair: { flexDirection: 'row', gap: 12 },
    town: { flex: 3 },
    postcode: { flex: 2 },
    note: { marginLeft: 4 }
})
