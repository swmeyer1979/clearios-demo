// swift-tools-version:5.9
import PackageDescription

let package = Package(
    name: "ClearIODemo",
    platforms: [
        .iOS(.v17),
        .macOS(.v14)
    ],
    products: [
        .library(name: "ClearIODemo", targets: ["ClearIODemo"])
    ],
    targets: [
        .target(
            name: "ClearIODemo",
            path: "ClearIODemo/Sources/ClearIODemo"
        ),
        .testTarget(
            name: "ClearIODemoTests",
            dependencies: ["ClearIODemo"],
            path: "ClearIODemo/Tests/ClearIODemoTests"
        )
    ]
)
