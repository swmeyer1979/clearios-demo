import XCTest
@testable import ClearIODemo

final class ModelsTests: XCTestCase {
    func testMessageRequestRoundTrip() throws {
        let req = MessageRequest(userId: "u1", text: "hello")
        let data = try JSONEncoder().encode(req)
        let decoded = try JSONDecoder().decode(MessageRequest.self, from: data)
        XCTAssertEqual(decoded.userId, "u1")
        XCTAssertEqual(decoded.text, "hello")
    }

    func testMessageReplyDecode() throws {
        let json = #"{"reply":"hi","behavior":"greet"}"#.data(using: .utf8)!
        let reply = try JSONDecoder().decode(MessageReply.self, from: json)
        XCTAssertEqual(reply.reply, "hi")
        XCTAssertEqual(reply.behavior, "greet")
    }
}
