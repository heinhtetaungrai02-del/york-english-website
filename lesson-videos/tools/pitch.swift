// Shift the pitch of a WAV file without changing its speed (macOS).
//   swift tools/pitch.swift in.wav out.wav 200      (200 cents = 2 semitones higher)
// Used by make-voice.py when the voice script has "# pitch: +200".
import AVFoundation

func shiftPitch(_ inPath: String, _ outPath: String, _ cents: Float) throws -> AVAudioFramePosition {
  let input = try AVAudioFile(forReading: URL(fileURLWithPath: inPath))
  let fmt = input.processingFormat
  let engine = AVAudioEngine(), player = AVAudioPlayerNode(), shift = AVAudioUnitTimePitch()
  shift.pitch = cents
  engine.attach(player); engine.attach(shift)
  engine.connect(player, to: shift, format: fmt)
  engine.connect(shift, to: engine.mainMixerNode, format: fmt)
  try engine.enableManualRenderingMode(.offline, format: fmt, maximumFrameCount: 4096)
  try engine.start()
  player.scheduleFile(input, at: nil)
  player.play()
  // The output file is closed (and its header written) when it goes out of scope at the end of this function.
  let output = try AVAudioFile(forWriting: URL(fileURLWithPath: outPath), settings: input.fileFormat.settings,
                               commonFormat: fmt.commonFormat, interleaved: fmt.isInterleaved)
  let buf = AVAudioPCMBuffer(pcmFormat: engine.manualRenderingFormat, frameCapacity: engine.manualRenderingMaximumFrameCount)!
  let total = input.length + AVAudioFramePosition(fmt.sampleRate * 0.25)   // a little tail for the effect
  while engine.manualRenderingSampleTime < total {
    let n = AVAudioFrameCount(min(Int64(buf.frameCapacity), total - engine.manualRenderingSampleTime))
    let status = try engine.renderOffline(n, to: buf)
    if status == .success { try output.write(from: buf) } else if status == .error { break }
  }
  engine.stop()
  return output.length
}

let a = CommandLine.arguments
do { _ = try shiftPitch(a[1], a[2], Float(a[3])!) } catch { print("pitch error:", error); exit(1) }
