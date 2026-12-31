// What a picture's label says, read by macOS itself (Vision), one line a file:
//   path <TAB> line | line | line
// Used by `check-labels.mjs`: the reader never sees what it should find.
import Foundation
import Vision
import ImageIO

setvbuf(stdout, nil, _IOLBF, 0)
let files = Array(CommandLine.arguments.dropFirst())
let lock = NSLock()
DispatchQueue.concurrentPerform(iterations: files.count) { i in
  let url = URL(fileURLWithPath: files[i]) as CFURL
  guard let source = CGImageSourceCreateWithURL(url, nil),
    let image = CGImageSourceCreateImageAtIndex(source, 0, nil)
  else { lock.lock(); print("\(files[i])\t!"); lock.unlock(); return }
  let request = VNRecognizeTextRequest()
  request.recognitionLevel = .accurate
  request.usesLanguageCorrection = false
  request.recognitionLanguages = ["en-US"]
  try? VNImageRequestHandler(cgImage: image).perform([request])
  let lines = (request.results ?? []).compactMap { $0.topCandidates(1).first?.string }
  lock.lock(); print("\(files[i])\t\(lines.joined(separator: " | "))"); lock.unlock()
}
