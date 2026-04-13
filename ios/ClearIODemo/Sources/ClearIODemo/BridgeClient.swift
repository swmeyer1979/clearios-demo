import Foundation

/// Thin URLSession wrapper that posts a message to the bridge and decodes the reply.
public actor BridgeClient {
    private let baseURL: URL
    private let session: URLSession
    private let encoder: JSONEncoder
    private let decoder: JSONDecoder

    public init(baseURL: URL = URL(string: "http://localhost:8787")!,
                session: URLSession = .shared) {
        self.baseURL = baseURL
        self.session = session
        self.encoder = JSONEncoder()
        self.decoder = JSONDecoder()
    }

    public func send(userId: String, text: String) async throws -> MessageReply {
        var request = URLRequest(url: baseURL.appendingPathComponent("message"))
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        request.httpBody = try encoder.encode(MessageRequest(userId: userId, text: text))

        let (data, response) = try await session.data(for: request)
        guard let http = response as? HTTPURLResponse, (200..<300).contains(http.statusCode) else {
            throw BridgeError.badStatus
        }
        return try decoder.decode(MessageReply.self, from: data)
    }
}

public enum BridgeError: Error {
    case badStatus
}
