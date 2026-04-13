import Foundation

/// Request sent from the iOS app to the bridge.
public struct MessageRequest: Codable, Sendable {
    public let userId: String
    public let text: String

    public init(userId: String, text: String) {
        self.userId = userId
        self.text = text
    }
}

/// Reply returned from the bridge after a behavior runs.
public struct MessageReply: Codable, Sendable, Identifiable {
    public var id: UUID = UUID()
    public let reply: String
    public let behavior: String

    private enum CodingKeys: String, CodingKey {
        case reply, behavior
    }
}

/// One row in the on-screen conversation log.
public struct ChatTurn: Identifiable, Sendable {
    public let id = UUID()
    public let role: Role
    public let text: String
    public let behavior: String?

    public enum Role: String, Sendable { case user, assistant }
}
