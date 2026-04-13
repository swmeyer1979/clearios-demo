# clearios-demo

Full-stack iOS AI companion architecture — SwiftUI client, Node.js behavior bridge, APNs relay.

A reference skeleton showing how to ship an AI-powered iOS companion app where the
intelligence lives on a server you control, not in the app binary. Behaviors are
pure-function modules deployable on every git push, no App Store review required.

## Architecture

```mermaid
flowchart-LR
    iOS["iOS App<br/>SwiftUI + Observation"]
    Bridge["Bridge<br/>Node.js + behaviors"]
    LLM["LLM<br/>Anthropic Claude"]
    Relay["APNs Relay<br/>Node.js"]
    APNs["Apple APNs"]

    iOS -- "HTTPS + JSON<br/>POST /message" --> Bridge
    Bridge -- "HTTPS<br/>messages.create" --> LLM
    LLM -- "JSON reply" --> Bridge
    Bridge -- "JSON reply" --> iOS
    Bridge -- "HTTPS<br/>POST /push" --> Relay
    Relay -- "HTTP/2<br/>token auth" --> APNs
    APNs -- "Push payload" --> iOS
```

## User flow

```mermaid
sequenceDiagram
    actor User
    participant App as iOS App
    participant Bridge
    participant Router
    participant Behavior as Behavior Module
    participant LLM

    User->>App: types message
    App->>Bridge: POST /message {userId, text}
    Bridge->>Router: route(text)
    Router->>Behavior: run(input)
    Behavior->>LLM: prompt
    LLM-->>Behavior: completion
    Behavior-->>Router: output
    Router-->>Bridge: reply
    Bridge-->>App: 200 {reply}
    App-->>User: render

    Note over Bridge,App: --- async push flow ---
    Bridge->>Relay: POST /push {deviceToken, payload}
    Relay->>App: APNs delivery
    App-->>User: notification
```

## Why this shape

Splitting the iOS client from the behavior logic is the single highest-leverage
decision in an LLM-powered consumer app:

- **Pure-function behavior modules** are trivially testable. Each module is
  `(input) => output`, no I/O, no globals. You can unit test thousands of them.
- **Server-side intelligence redeploys in seconds.** Tweaking a prompt, swapping
  a model, or shipping a new behavior never requires an App Store release cycle.
- **The iOS app stays a thin shell.** UI, local state, push handling. That's it.
  A tiny app surface means fewer bugs, faster TestFlight cycles, and the ability
  to support older iOS versions without compromising the AI feature set.
- **The APNs relay is isolated** so credentials and the @parse/node-apn client
  live in one process you can scale and rotate independently of the bridge.

## Components

### `ios/` — SwiftUI client
A Swift Package using SwiftUI and the Observation framework (`@Observable`).
Sends user input to the bridge over HTTPS and renders replies. ~250 LOC.

### `bridge/` — Node.js behavior bridge
A TypeScript HTTP server exposing `POST /message`. A router inspects each
incoming message, dispatches to a pure-function behavior module, and returns
the reply. The LLM wrapper falls back to canned demo responses if no API key
is set so the bridge runs offline out of the box.

### `apns-relay/` — APNs push relay
A standalone TypeScript service exposing `POST /push`. In demo mode it logs
and returns success. Set `APNS_ENABLED=true` plus credentials to send real
pushes via `@parse/node-apn`.

## Layout

```
clearios-demo/
├── ios/             SwiftUI client (Swift Package)
├── bridge/          Behavior bridge (Node.js + TypeScript)
├── apns-relay/      APNs push relay (Node.js + TypeScript)
├── docker-compose.yml   bridge + relay together
└── README.md
```

## Security note

This is a **demo/reference skeleton, not a hardened service.** Both the bridge and the APNs relay run without authentication on their HTTP endpoints — adding auth is out of scope for the architectural reference. Both services therefore bind to `127.0.0.1` by default (in source and in `docker-compose.yml`) so nothing is reachable from outside the host. If you want to run either service on a shared network, front it with your own auth layer (mTLS, shared-secret header, reverse proxy with API key, etc.) and change `HOST` explicitly. **Do not expose `/message` or `/push` to the public internet.**

## Quick start

### Bridge

```bash
cd bridge
npm install
npm run dev
# POST http://localhost:8787/message  {"userId":"u1","text":"hello"}
```

### APNs relay

```bash
cd apns-relay
npm install
npm run dev
# POST http://localhost:8788/push  {"deviceToken":"...","payload":{...}}
```

### iOS app

```bash
cd ios
open Package.swift   # opens in Xcode
```

Or build from CLI:

```bash
cd ios && swift build
```

### All-in-one (bridge + relay)

```bash
docker-compose up
```

## Behavior module pattern

Every behavior is a pure function. No I/O. No globals. No hidden state.

```ts
// bridge/src/behaviors/focus.ts
import type { BehaviorInput, BehaviorOutput } from "../types.js";

export const name = "focus";

export function matches(text: string): boolean {
  return /\b(focus|distract|stuck)\b/i.test(text);
}

export async function run(input: BehaviorInput): Promise<BehaviorOutput> {
  const prompt = `User feels stuck. Suggest one tiny next action.\n\n${input.text}`;
  const reply = await input.llm.complete(prompt);
  return { reply, behavior: name };
}
```

The router calls `matches()` to pick a behavior, then `run()` to execute it.
Adding a new behavior is one file. Testing it is one import and a function call.

## Stack

| Component  | Language   | Runtime   | Key libraries                                |
| ---------- | ---------- | --------- | -------------------------------------------- |
| iOS        | Swift 5.9+ | iOS 17+   | SwiftUI, Observation, URLSession, async/await |
| Bridge     | TypeScript | Node 22+  | Express, @anthropic-ai/sdk, tsx              |
| APNs Relay | TypeScript | Node 22+  | Express, @parse/node-apn (optional)          |

## Status

Demo / reference skeleton. Minimal but runnable. Not a product.

## License

MIT — see [LICENSE](LICENSE).
