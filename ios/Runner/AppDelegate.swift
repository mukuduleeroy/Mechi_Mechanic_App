import AVFoundation
import CoreLocation
import Flutter
import UIKit

@main
@objc class AppDelegate: FlutterAppDelegate, FlutterImplicitEngineDelegate {
  private let locationPermission = CLLocationManager()
  private var calloutPlayer: AVAudioPlayer?

  override func application(
    _ application: UIApplication,
    didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?
  ) -> Bool {
    return super.application(application, didFinishLaunchingWithOptions: launchOptions)
  }

  func didInitializeImplicitFlutterEngine(_ engineBridge: FlutterImplicitEngineBridge) {
    GeneratedPluginRegistrant.register(with: engineBridge.pluginRegistry)
    guard let registrar = engineBridge.pluginRegistry.registrar(forPlugin: "MechiJobActions") else {
      return
    }
    let channel = FlutterMethodChannel(name: "mechi/job_actions", binaryMessenger: registrar.messenger())
    let ringtone = registrar.lookupKey(forAsset: "assets/audio/callout_ring.wav")
    channel.setMethodCallHandler { [weak self] call, result in
      if call.method == "requestBackgroundLocation" {
        guard let manager = self?.locationPermission,
              manager.authorizationStatus == .authorizedWhenInUse else {
          result(false)
          return
        }
        manager.requestAlwaysAuthorization()
        result(true)
        return
      }
      if call.method == "ringCallout" {
        guard let self, let path = Bundle.main.path(forResource: ringtone, ofType: nil) else {
          result(false)
          return
        }
        do {
          self.calloutPlayer = try AVAudioPlayer(contentsOf: URL(fileURLWithPath: path))
          result(self.calloutPlayer?.play() == true)
        } catch {
          result(false)
        }
        return
      }
      guard let argument = call.arguments as? String else {
        result(false)
        return
      }
      let url: URL?
      switch call.method {
      case "directions":
        guard let browser = URLComponents(string: argument),
              browser.scheme == "https", browser.host == "www.google.com",
              let destination = browser.queryItems?.first(where: { $0.name == "destination" })?.value else {
          result(false)
          return
        }
        var maps = URLComponents()
        maps.scheme = "maps"
        maps.host = ""
        maps.queryItems = [URLQueryItem(name: "daddr", value: destination),
                           URLQueryItem(name: "dirflg", value: "d")]
        if let appleMaps = maps.url {
          UIApplication.shared.open(appleMaps) { opened in
            if opened {
              result(true)
            } else if let fallback = browser.url {
              UIApplication.shared.open(fallback, completionHandler: { result($0) })
            } else {
              result(false)
            }
          }
          return
        }
        url = browser.url
      case "dial":
        url = URL(string: "tel:" + argument)
      default:
        result(FlutterMethodNotImplemented)
        return
      }
      guard let url else {
        result(false)
        return
      }
      UIApplication.shared.open(url, completionHandler: { result($0) })
    }
  }
}
