const { withAppBuildGradle } = require('expo/config-plugins')

// Release builds run Android lint over every library. For Stripe that means resolving its optional
// card push-provisioning dependency (play-services-tapandpay), which Google doesn't publish
// publicly, so the build fails. The app doesn't use push provisioning, so skip lint on release.
module.exports = function withoutReleaseLint(config) {
    return withAppBuildGradle(config, (config) => {
        if (!config.modResults.contents.includes('checkReleaseBuilds')) {
            config.modResults.contents = config.modResults.contents.replace(
                /^android \{$/m,
                'android {\n    lint {\n        checkReleaseBuilds false\n    }\n'
            )
        }
        return config
    })
}
