const { withAppDelegate } = require('expo/config-plugins')

// Stops letters going missing when someone types quickly on iOS.
//
// React Native hands each letter back to the box a moment after it's typed. iOS has often styled it
// slightly differently by then, so React Native takes the text as changed and writes all of it into the
// box again, and letters typed in that moment are lost. (Password boxes only compare the letters, so
// they never had this.) React Native comes ready-built, so this is changed as the app starts.
const CALL = '    keepTypedLetters()'

const FUNCTION = `
/// While a box is being typed in, text with the same letters, colour and font counts as unchanged.
/// See plugins/withReliableTyping.js.
private func keepTypedLetters() {
  typealias Compare = @convention(c) (UIView, Selector, NSAttributedString?, NSAttributedString?) -> Bool
  let name = NSSelectorFromString("_textOf:equals:")
  guard let box = NSClassFromString("RCTTextInputComponentView"), let method = class_getInstanceMethod(box, name) else {
    assertionFailure("React Native compares text differently now: check plugins/withReliableTyping.js")
    return
  }
  let original = unsafeBitCast(method_getImplementation(method), to: Compare.self)

  let compare: @convention(block) (UIView, NSAttributedString?, NSAttributedString?) -> Bool = { view, new, old in
    if original(view, name, new, old) { return true }
    guard let new, let old, new.length > 0, new.length == old.length, new.string == old.string,
      view.subviews.contains(where: { $0.isFirstResponder }) else { return false }

    let looks: [NSAttributedString.Key] = [.foregroundColor, .font]
    return looks.allSatisfy { key in
      let (newLook, oldLook) = (new.attribute(key, at: 0, effectiveRange: nil), old.attribute(key, at: 0, effectiveRange: nil))
      return newLook as? NSObject == oldLook as? NSObject
    }
  }
  method_setImplementation(method, imp_implementationWithBlock(compare))
}
`

module.exports = function withReliableTyping(config) {
    return withAppDelegate(config, config => {
        let { contents } = config.modResults
        if (!contents.includes(CALL)) {
            const updated = contents.replace(/^    return super\.application\(application, didFinishLaunchingWithOptions.*$/m, line => CALL + '\n' + line)
            if (updated === contents) throw new Error('withReliableTyping: AppDelegate has no place to add the call')
            config.modResults.contents = updated.trimEnd() + '\n' + FUNCTION
        }
        return config
    })
}
