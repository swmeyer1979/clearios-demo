# ios

SwiftUI client for the clearios-demo iOS AI companion.

A Swift Package targeting iOS 17+ and macOS 14+. The app posts user messages
to the bridge over HTTPS and renders replies in a chat list.

## Open in Xcode

```bash
open Package.swift
```

Then pick the `ClearIODemo` scheme and run on an iOS 17+ simulator.

## Build from CLI

```bash
swift build
```

## Layout

```
ios/
├── Package.swift
└── ClearIODemo/
    ├── Sources/ClearIODemo/
    │   ├── ClearIODemoApp.swift   App entry
    │   ├── ContentView.swift      SwiftUI chat view + @Observable view model
    │   ├── BridgeClient.swift     URLSession actor that talks to the bridge
    │   └── Models.swift           Codable request/reply types
    └── Tests/ClearIODemoTests/
        └── ModelsTests.swift
```

## Configure the bridge URL

`BridgeClient` defaults to `http://localhost:8787`. For a real device, point it
at your bridge's public HTTPS endpoint:

```swift
let client = BridgeClient(baseURL: URL(string: "https://bridge.example.com")!)
```
