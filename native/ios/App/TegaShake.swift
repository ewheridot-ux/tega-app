import UIKit

// b368: shaking the phone opens "Report a glitch" in the app (TegaNativePlugin forwards it as a "shake" event).
enum TegaShake { static let note = Notification.Name("TegaShake") }

extension UIWindow {
    open override func motionEnded(_ motion: UIEvent.EventSubtype, with event: UIEvent?) {
        if motion == .motionShake { NotificationCenter.default.post(name: TegaShake.note, object: nil) }
        super.motionEnded(motion, with: event)
    }
}
