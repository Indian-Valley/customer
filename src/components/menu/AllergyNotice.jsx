import { Notice } from '@/src/components/ui/Feedback'

export default function AllergyNotice() {
    return (
        <Notice icon="alert-outline" title="Food allergies">
            Please tell us about any allergy or intolerance before you order: call or email us, or use the notes at checkout.
        </Notice>
    )
}
