const { withAndroidManifest } = require('@expo/config-plugins')

// With targetSdkVersion 36, Android 16+ enables predictive back by default. React Native 0.76
// doesn't support it, so the hardware back button bypasses React Navigation and closes the app
// from any screen. Opt out until we upgrade to an Expo/RN version with predictive back support
// (then switch to Expo's `android.predictiveBackGestureEnabled` setting and delete this plugin).
module.exports = function withDisablePredictiveBack(config) {
    return withAndroidManifest(config, config => {
        const application = config.modResults.manifest.application?.[0]
        if (application) {
            application.$['android:enableOnBackInvokedCallback'] = 'false'
        }
        return config
    })
}
