// The reasons Supabase gives for refusing a login, a sign-up or a new password.
const MESSAGES = {
    invalid_credentials: 'That email and password don\'t match an account',
    email_not_confirmed: 'Open the link in the email we sent you, then log in',
    user_already_exists: 'There\'s already an account with this email',
    email_exists: 'There\'s already an account with this email',
    email_address_invalid: 'That doesn\'t look like a real email address',
    weak_password: 'Choose a stronger password',
    same_password: 'That\'s already your password. Choose a different one.',
    over_request_rate_limit: 'Too many tries. Please wait a few minutes.',
    over_email_send_rate_limit: 'Too many tries. Please wait a few minutes.'
}

/** What to tell the customer about an error from supabase.auth. */
export const authMessage = error =>
    MESSAGES[error.code] ?? 'Something went wrong. Please check your connection and try again.'
