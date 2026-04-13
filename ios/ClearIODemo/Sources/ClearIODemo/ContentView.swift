#if canImport(SwiftUI)
import SwiftUI
import Observation

@Observable
@MainActor
public final class ChatViewModel {
    public var input: String = ""
    public var turns: [ChatTurn] = []
    public var sending: Bool = false
    public var error: String?

    private let client: BridgeClient
    private let userId: String

    public init(client: BridgeClient = BridgeClient(), userId: String = "demo-user") {
        self.client = client
        self.userId = userId
    }

    public func send() async {
        let text = input.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !text.isEmpty, !sending else { return }
        sending = true
        error = nil
        input = ""
        turns.append(ChatTurn(role: .user, text: text, behavior: nil))
        do {
            let reply = try await client.send(userId: userId, text: text)
            turns.append(ChatTurn(role: .assistant, text: reply.reply, behavior: reply.behavior))
        } catch {
            self.error = "\(error)"
        }
        sending = false
    }
}

public struct ContentView: View {
    @State private var model = ChatViewModel()

    public init() {}

    public var body: some View {
        VStack(spacing: 0) {
            ScrollView {
                LazyVStack(alignment: .leading, spacing: 12) {
                    ForEach(model.turns) { turn in
                        TurnRow(turn: turn)
                    }
                }
                .padding()
            }
            if let error = model.error {
                Text(error).foregroundStyle(.red).font(.caption).padding(.horizontal)
            }
            HStack {
                TextField("Say something…", text: $model.input)
                    .textFieldStyle(.roundedBorder)
                    .onSubmit { Task { await model.send() } }
                Button("Send") { Task { await model.send() } }
                    .disabled(model.sending || model.input.isEmpty)
            }
            .padding()
        }
    }
}

private struct TurnRow: View {
    let turn: ChatTurn

    var body: some View {
        VStack(alignment: turn.role == .user ? .trailing : .leading, spacing: 2) {
            Text(turn.text)
                .padding(10)
                .background(turn.role == .user ? .blue.opacity(0.15) : .gray.opacity(0.15))
                .clipShape(RoundedRectangle(cornerRadius: 12))
            if let b = turn.behavior {
                Text(b).font(.caption2).foregroundStyle(.secondary)
            }
        }
        .frame(maxWidth: .infinity, alignment: turn.role == .user ? .trailing : .leading)
    }
}
#endif
