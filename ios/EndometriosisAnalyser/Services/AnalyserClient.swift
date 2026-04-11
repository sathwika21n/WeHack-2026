import Foundation

struct AnalyzeResponse: Decodable {
    let riskBand: String
    let similarityScore: Double
    let matchedSymptoms: [String]
    let explanationMarkdown: String
    let disclaimer: String

    enum CodingKeys: String, CodingKey {
        case riskBand = "risk_band"
        case similarityScore = "similarity_score"
        case matchedSymptoms = "matched_symptoms"
        case explanationMarkdown = "explanation_markdown"
        case disclaimer
    }
}

/// Minimal client for the FastAPI JWT flow. Replace stub auth with real Sign in with Apple + backend verification.
final class AnalyserClient: @unchecked Sendable {
    static let shared = AnalyserClient()

    private let session: URLSession
    private let decoder = JSONDecoder()

    private init() {
        let config = URLSessionConfiguration.ephemeral
        config.timeoutIntervalForRequest = 30
        session = URLSession(configuration: config)
    }

    func ensureToken() async throws -> String {
        if let existing = try KeychainTokenStore.load(), !existing.isEmpty {
            return existing
        }
        let url = APIConfiguration.baseURL.appendingPathComponent("api/v1/auth/apple")
        var req = URLRequest(url: url)
        req.httpMethod = "POST"
        req.setValue("application/json", forHTTPHeaderField: "Content-Type")
        let body = ["apple_user_id": "ios-prototype-user"]
        req.httpBody = try JSONSerialization.data(withJSONObject: body)
        let (data, res) = try await session.data(for: req)
        guard let http = res as? HTTPURLResponse, (200 ... 299).contains(http.statusCode) else {
            throw URLError(.badServerResponse)
        }
        struct TokenPayload: Decodable {
            let accessToken: String
            enum CodingKeys: String, CodingKey {
                case accessToken = "access_token"
            }
        }
        let tok = try decoder.decode(TokenPayload.self, from: data).accessToken
        try KeychainTokenStore.save(token: tok)
        return tok
    }

    func analyze(token: String, vector: [Double]) async throws -> AnalyzeResponse {
        let url = APIConfiguration.baseURL.appendingPathComponent("api/v1/analyzer/analyze")
        var req = URLRequest(url: url)
        req.httpMethod = "POST"
        req.setValue("application/json", forHTTPHeaderField: "Content-Type")
        req.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
        let body: [String: Any] = ["symptom_vector": vector]
        req.httpBody = try JSONSerialization.data(withJSONObject: body)
        let (data, res) = try await session.data(for: req)
        guard let http = res as? HTTPURLResponse, (200 ... 299).contains(http.statusCode) else {
            throw URLError(.badServerResponse)
        }
        return try decoder.decode(AnalyzeResponse.self, from: data)
    }
}
