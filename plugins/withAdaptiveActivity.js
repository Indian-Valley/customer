const { AndroidConfig, withAndroidManifest, withMainActivity } = require('expo/config-plugins')

// Two things Android leaves to the app's own activity.
//
// Orientation: phones stay upright, but tablets and opened foldables can be turned, as every page
// has a layout for that. Locked to portrait, a tablet held sideways shows a narrow strip of app
// between two black bars. (app.json's `orientation` can't tell them apart.)
//
// The back, home and recents buttons: React Native leaves them as they are. On some phones that's
// white, which can't be seen on a light page, and they'd stay the same when the app goes dark. So
// they're set as the app opens, and again whenever the theme changes.
const METHODS = `
  override fun onConfigurationChanged(newConfig: android.content.res.Configuration) {
    super.onConfigurationChanged(newConfig)
    updateOrientation()
    updateNavigationBar()
  }

  private fun updateOrientation() {
    val canTurn = isInMultiWindowMode || resources.configuration.smallestScreenWidthDp >= 600
    val wanted =
      if (canTurn) android.content.pm.ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED
      else android.content.pm.ActivityInfo.SCREEN_ORIENTATION_PORTRAIT
    if (requestedOrientation != wanted) requestedOrientation = wanted
  }

  private fun updateNavigationBar() {
    val night = resources.configuration.uiMode and android.content.res.Configuration.UI_MODE_NIGHT_MASK
    val isLight = night != android.content.res.Configuration.UI_MODE_NIGHT_YES

    // From Android 12, React Native sets the status bar in a way that turns the older one off.
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
      val light = android.view.WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS
      window.insetsController?.setSystemBarsAppearance(if (isLight) light else 0, light)
    } else if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
      androidx.core.view.WindowInsetsControllerCompat(window, window.decorView).isAppearanceLightNavigationBars = isLight
    }
  }
`

// Adds `addition` on the line after the one that matches `anchor`, unless it's there already.
const addAfter = (contents, anchor, addition) => {
    if (contents.includes(addition)) return contents
    const updated = contents.replace(anchor, line => line + '\n' + addition)
    if (updated === contents) throw new Error(`withAdaptiveActivity: MainActivity has nothing like ${anchor}`)
    return updated
}

module.exports = function withAdaptiveActivity(config) {
    config = withAndroidManifest(config, config => {
        const activity = AndroidConfig.Manifest.getMainActivityOrThrow(config.modResults)
        activity.$['android:screenOrientation'] = 'unspecified'
        return config
    })
    return withMainActivity(config, config => {
        let { contents } = config.modResults
        contents = addAfter(contents, /^class MainActivity .*\{$/m, METHODS)
        contents = addAfter(contents, /^ *super\.onCreate\(.*\)$/m, '    updateOrientation() // before anything is drawn\n    updateNavigationBar()')
        config.modResults.contents = contents
        return config
    })
}
