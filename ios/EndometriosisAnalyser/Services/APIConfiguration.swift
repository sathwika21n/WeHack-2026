import Foundation

enum APIConfiguration {
    /// Simulator: http://127.0.0.1:8000 — device: use your Mac LAN IP.
    static var baseURL: URL = URL(string: "http://127.0.0.1:8000")!
}
