// Turns SVG files and pages into PNG with the WebKit that is part of macOS. Used only to make and check the pictures here.
//   swiftc -O scripts/shot.swift -o build/shot
//   build/shot WIDTH HEIGHT SCALE file.svg out.png [file2.svg out2.png ...]     an SVG is shown the way GitHub shows it, inside <img>
//   build/shot WIDTH HEIGHT SCALE page.html out.png --js 'code' [--wait SECONDS]  runs code in the page first; the code may return a text
import AppKit
import WebKit

var a = Array(CommandLine.arguments.dropFirst())
var js: String? = nil, wait = 0.4
if let i = a.firstIndex(of: "--js") { js = a[i + 1]; a.removeSubrange(i...(i + 1)) }
if let i = a.firstIndex(of: "--wait") { wait = Double(a[i + 1])!; a.removeSubrange(i...(i + 1)) }
let w = Double(a[0])!, h = Double(a[1])!, scale = Double(a[2])!
var jobs: [(String, String)] = []
var k = 3
while k + 1 < a.count { jobs.append((a[k], a[k + 1])); k += 2 }

final class Shooter: NSObject, WKNavigationDelegate {
  let view: WKWebView, window: NSWindow
  var at = 0
  override init() {
    view = WKWebView(frame: NSRect(x: 0, y: 0, width: w, height: h))
    window = NSWindow(contentRect: view.frame, styleMask: [.borderless], backing: .buffered, defer: false)
    super.init()
    window.contentView = view
    view.navigationDelegate = self
  }
  func next() {
    if at == jobs.count { exit(0) }
    let url = URL(fileURLWithPath: jobs[at].0)
    if url.pathExtension == "svg", let data = try? Data(contentsOf: url) {
      view.loadHTMLString("<body style='margin:0;background:#fff'><img style='width:100%;display:block' src='data:image/svg+xml;base64,\(data.base64EncodedString())'>", baseURL: nil)
    } else { view.loadFileURL(url, allowingReadAccessTo: url.deletingLastPathComponent()) }
  }
  func webView(_ v: WKWebView, didFinish n: WKNavigation!) {
    if let code = js {
      v.callAsyncJavaScript(code, arguments: [:], in: nil, in: .page) { r in
        switch r { case .success(let x): if !(x is NSNull) { print(x) }; case .failure(let e): print("page error:", e) }
        DispatchQueue.main.asyncAfter(deadline: .now() + wait) { self.snap() }
      }
    } else { DispatchQueue.main.asyncAfter(deadline: .now() + wait) { self.snap() } }
  }
  func snap() {
    let c = WKSnapshotConfiguration()
    c.snapshotWidth = NSNumber(value: w * scale / Double(window.backingScaleFactor))
    view.takeSnapshot(with: c) { img, err in
      guard let img = img, let tiff = img.tiffRepresentation, let rep = NSBitmapImageRep(data: tiff), let png = rep.representation(using: .png, properties: [:]) else { print("no picture:", err as Any); exit(1) }
      try! png.write(to: URL(fileURLWithPath: jobs[self.at].1))
      self.at += 1; self.next()
    }
  }
}
NSApplication.shared.setActivationPolicy(.prohibited)
let s = Shooter()
s.next()
DispatchQueue.main.asyncAfter(deadline: .now() + 300) { print("too slow"); exit(1) }
NSApplication.shared.run()
