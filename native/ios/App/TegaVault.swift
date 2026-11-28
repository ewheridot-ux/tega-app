import Foundation
import UIKit
import Capacitor
import PhotosUI
import AVFoundation
import UniformTypeIdentifiers
import ImageIO

// Tape vault (Modeling): move casting tapes, selfies and digitals out of Photos into Tega's own folder on this phone.
// vaultPick copies what you choose (originals untouched), vaultDelete asks iOS to remove the originals
// (iOS shows its own "Delete N items?" and keeps them in Recently Deleted for 30 days), vaultRemove deletes vault files.
enum TegaVaultState { static var call: CAPPluginCall? }

extension TegaNativePlugin: PHPickerViewControllerDelegate {
    static func vaultDir() -> URL {
        let d = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0].appendingPathComponent("TegaVault", isDirectory: true)
        try? FileManager.default.createDirectory(at: d, withIntermediateDirectories: true)
        return d
    }

    @objc func vaultPick(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            var cfg = PHPickerConfiguration(photoLibrary: .shared())
            cfg.selectionLimit = 0
            cfg.filter = .any(of: [.images, .videos])
            cfg.preferredAssetRepresentationMode = .current
            let p = PHPickerViewController(configuration: cfg)
            p.delegate = self
            TegaVaultState.call = call
            guard let vc = self.bridge?.viewController else { call.resolve(["items": [], "reason": "no view"]); return }
            vc.present(p, animated: true)
        }
    }

    // b331: fast import. A full-size HEIC used to be decoded twice and re-encoded at full quality, with every pick processed at once
    // (memory thrash → minutes for a handful of photos). Now ImageIO downsamples straight from the file (no full decode), two items run
    // at a time, and the app gets a "vaultProgress" event per item so it can show "Moving 3 of 12…".
    static func downsample(_ url: URL, _ maxPx: CGFloat) -> CGImage? {
        guard let src = CGImageSourceCreateWithURL(url as CFURL, [kCGImageSourceShouldCache: false] as CFDictionary) else { return nil }
        let o = [kCGImageSourceCreateThumbnailFromImageAlways: true, kCGImageSourceCreateThumbnailWithTransform: true,
                 kCGImageSourceShouldCacheImmediately: true, kCGImageSourceThumbnailMaxPixelSize: maxPx] as CFDictionary
        return CGImageSourceCreateThumbnailAtIndex(src, 0, o)
    }
    static func writeJPEG(_ cg: CGImage, _ to: URL, _ q: CGFloat) -> Bool {
        guard let d = CGImageDestinationCreateWithURL(to as CFURL, UTType.jpeg.identifier as CFString, 1, nil) else { return false }
        CGImageDestinationAddImage(d, cg, [kCGImageDestinationLossyCompressionQuality: q] as CFDictionary)
        return CGImageDestinationFinalize(d)
    }

    public func picker(_ picker: PHPickerViewController, didFinishPicking results: [PHPickerResult]) {
        picker.dismiss(animated: true)
        guard let call = TegaVaultState.call else { return }
        TegaVaultState.call = nil
        if results.isEmpty { call.resolve(["items": []]); return }
        let dir = TegaNativePlugin.vaultDir(), total = results.count
        let g = DispatchGroup(), lock = NSLock(), gate = DispatchSemaphore(value: 2)
        var items: [[String: Any]] = [], done = 0
        DispatchQueue.main.async { self.notifyListeners("vaultProgress", data: ["done": 0, "total": total]) }
        DispatchQueue.global(qos: .userInitiated).async {
            for r in results {
                gate.wait(); g.enter()
                let prov = r.itemProvider
                let isVid = prov.hasItemConformingToTypeIdentifier(UTType.movie.identifier)
                let type = isVid ? UTType.movie.identifier : UTType.image.identifier
                prov.loadFileRepresentation(forTypeIdentifier: type) { url, _ in
                    defer {
                        lock.lock(); done += 1; let n = done; lock.unlock()
                        DispatchQueue.main.async { self.notifyListeners("vaultProgress", data: ["done": n, "total": total]) }
                        gate.signal(); g.leave()
                    }
                    guard let url = url else { return }
                    autoreleasepool {
                        let id = UUID().uuidString
                        var ext = url.pathExtension.lowercased()
                        if ext.isEmpty { ext = isVid ? "mov" : "jpg" }
                        var dest = dir.appendingPathComponent("\(id).\(ext)")
                        if !isVid, ["heic", "heif"].contains(ext) {
                            // the web view shows JPEG everywhere: 4032px keeps a 12MP photo at full size, without decoding it twice
                            dest = dir.appendingPathComponent("\(id).jpg")
                            guard let cg = TegaNativePlugin.downsample(url, 4032), TegaNativePlugin.writeJPEG(cg, dest, 0.86) else { return }
                        } else {
                            do { try FileManager.default.copyItem(at: url, to: dest) } catch { return }
                        }
                        var item: [String: Any] = ["id": id, "file": dest.absoluteString, "kind": isVid ? "video" : "photo", "asset": r.assetIdentifier ?? ""]
                        var thumb: CGImage? = nil
                        if isVid {
                            let a = AVURLAsset(url: dest)
                            let gen = AVAssetImageGenerator(asset: a)
                            gen.appliesPreferredTrackTransform = true
                            gen.maximumSize = CGSize(width: 480, height: 480)
                            thumb = try? gen.copyCGImage(at: CMTime(seconds: 0.5, preferredTimescale: 600), actualTime: nil)
                            let dur = CMTimeGetSeconds(a.duration)
                            if dur.isFinite { item["dur"] = dur }
                        } else {
                            thumb = TegaNativePlugin.downsample(dest, 480)
                        }
                        if let t = thumb {
                            let tu = dir.appendingPathComponent("\(id)_t.jpg")
                            if TegaNativePlugin.writeJPEG(t, tu, 0.75) { item["thumb"] = tu.absoluteString }
                        }
                        if let sz = (try? FileManager.default.attributesOfItem(atPath: dest.path))?[.size] as? NSNumber { item["size"] = sz.intValue }
                        lock.lock(); items.append(item); lock.unlock()
                    }
                }
            }
            g.notify(queue: .main) { call.resolve(["items": items]) }
        }
    }

    @objc func vaultDelete(_ call: CAPPluginCall) {
        let ids = (call.getArray("assets") ?? []).compactMap { $0 as? String }.filter { !$0.isEmpty }
        if ids.isEmpty { call.resolve(["ok": false, "deleted": 0, "reason": "nothing to delete"]); return }
        PHPhotoLibrary.requestAuthorization(for: .readWrite) { st in
            guard st == .authorized || st == .limited else { call.resolve(["ok": false, "deleted": 0, "reason": "no access"]); return }
            let assets = PHAsset.fetchAssets(withLocalIdentifiers: ids, options: nil)
            if assets.count == 0 { call.resolve(["ok": false, "deleted": 0, "reason": "not found"]); return }
            PHPhotoLibrary.shared().performChanges({ PHAssetChangeRequest.deleteAssets(assets) }) { ok, err in
                call.resolve(["ok": ok, "deleted": ok ? assets.count : 0, "reason": err?.localizedDescription ?? ""])
            }
        }
    }

    @objc func vaultRemove(_ call: CAPPluginCall) {
        let dir = TegaNativePlugin.vaultDir().standardizedFileURL.path
        var n = 0
        for s in (call.getArray("files") ?? []).compactMap({ $0 as? String }) {
            guard let u = URL(string: s), u.isFileURL, u.standardizedFileURL.path.hasPrefix(dir) else { continue }   // only ever inside the vault
            if (try? FileManager.default.removeItem(at: u)) != nil { n += 1 }
        }
        call.resolve(["removed": n])
    }
}
