#!/usr/bin/swift

import AppKit
import ImageIO

// Keep the user-provided artwork unchanged; prepare the opaque 1024px iOS asset.
let sourceURL = URL(fileURLWithPath: #filePath)
    .deletingLastPathComponent().appendingPathComponent("AppIconSource.png")
let outputURL = URL(fileURLWithPath: CommandLine.arguments.dropFirst().first ?? "AppIcon.png")
let canvasSize = 1024

guard let source = CGImageSourceCreateWithURL(sourceURL as CFURL, nil),
      let image = CGImageSourceCreateImageAtIndex(source, 0, nil),
      image.width == image.height,
      let colorSpace = CGColorSpace(name: CGColorSpace.sRGB),
      let context = CGContext(
        data: nil, width: canvasSize, height: canvasSize,
        bitsPerComponent: 8, bytesPerRow: 0, space: colorSpace,
        bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue
      ) else {
    fatalError("Could not load the square source artwork or create an opaque RGB bitmap")
}
context.interpolationQuality = .high
context.draw(image, in: CGRect(x: 0, y: 0, width: canvasSize, height: canvasSize))
guard let resized = context.makeImage(),
      let png = NSBitmapImageRep(cgImage: resized).representation(using: .png, properties: [:]) else {
    fatalError("Could not encode the app icon as PNG")
}
try FileManager.default.createDirectory(at: outputURL.deletingLastPathComponent(), withIntermediateDirectories: true)
try png.write(to: outputURL, options: .atomic)
print(outputURL.path)
