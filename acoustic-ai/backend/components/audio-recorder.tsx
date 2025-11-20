"use client"

import { useState, useRef, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Mic, Square, Play, Pause, Languages } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export function AudioRecorder() {
  const [isRecording, setIsRecording] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [audioLevel, setAudioLevel] = useState(0)
  const [transcript, setTranscript] = useState("")
  const [emotion, setEmotion] = useState<string | null>(null)
  const [backgroundNoise, setBackgroundNoise] = useState<string | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [language, setLanguage] = useState("en-US")
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const animationRef = useRef<number | null>(null)

  const startRecording = async () => {
    try {
      console.log("[v0] Starting recording")
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })

      const options = { mimeType: "audio/webm" }
      const mediaRecorder = new MediaRecorder(stream, options)
      mediaRecorderRef.current = mediaRecorder

      console.log("[v0] MediaRecorder created with mimeType:", mediaRecorder.mimeType)

      // Setup audio context for visualization
      const audioContext = new AudioContext()
      audioContextRef.current = audioContext
      const analyser = audioContext.createAnalyser()
      analyserRef.current = analyser
      analyser.fftSize = 2048
      const source = audioContext.createMediaStreamSource(stream)
      source.connect(analyser)

      const audioChunks: Blob[] = []
      mediaRecorder.ondataavailable = (event) => {
        console.log("[v0] Data available:", event.data.size, "bytes")
        audioChunks.push(event.data)
      }

      mediaRecorder.onstop = async () => {
        console.log("[v0] Recording stopped, processing", audioChunks.length, "chunks")
        const audioBlob = new Blob(audioChunks, { type: mediaRecorder.mimeType })
        console.log("[v0] Created blob:", audioBlob.size, "bytes, type:", audioBlob.type)
        await processAudio(audioBlob)
      }

      mediaRecorder.start()
      setIsRecording(true)
      visualize()
      console.log("[v0] Recording started")
    } catch (error) {
      console.error("[v0] Error starting recording:", error)
      alert("Failed to start recording. Please check microphone permissions.")
    }
  }

  const stopRecording = () => {
    console.log("[v0] Stopping recording")
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
      mediaRecorderRef.current.stream.getTracks().forEach((track) => track.stop())
      setIsRecording(false)
      setIsPaused(false)
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }

  const togglePause = () => {
    if (mediaRecorderRef.current) {
      if (isPaused) {
        mediaRecorderRef.current.resume()
        console.log("[v0] Recording resumed")
      } else {
        mediaRecorderRef.current.pause()
        console.log("[v0] Recording paused")
      }
      setIsPaused(!isPaused)
    }
  }

  const processAudio = async (audioBlob: Blob) => {
    try {
      console.log("[v0] Processing audio blob")
      setIsProcessing(true)

      const formData = new FormData()
      formData.append("audio", audioBlob)
      formData.append("language", language)

      console.log("[v0] Sending audio to API with language:", language)
      const response = await fetch("/api/process-audio", {
        method: "POST",
        body: formData,
      })

      console.log("[v0] API response status:", response.status)

      if (!response.ok) {
        const responseText = await response.text()
        console.error("[v0] API error response:", responseText)

        let errorMessage = `API returned ${response.status}`

        // Try to parse as JSON
        try {
          const errorData = JSON.parse(responseText)
          console.error("[v0] API error data:", errorData)

          // Display the detailed error information
          if (errorData.message) {
            errorMessage = errorData.message
          }
          if (errorData.details) {
            console.error("[v0] Error details:", errorData.details)
            errorMessage += `\n\nDetails: ${errorData.details}`
          }

          // If there's a transcript with error info, use that
          if (errorData.transcript && errorData.transcript.includes("Error")) {
            setTranscript(errorData.transcript)
            setEmotion(errorData.emotion || "error")
            setBackgroundNoise(errorData.backgroundNoise || null)
            return
          }
        } catch (parseError) {
          // If JSON parsing fails, use the text directly
          console.error("[v0] Failed to parse error as JSON:", parseError)
          errorMessage += `: ${responseText}`
        }

        throw new Error(errorMessage)
      }

      const data = await response.json()
      console.log("[v0] API response data:", data)

      setTranscript(data.transcript || "")
      setEmotion(data.emotion || null)
      setBackgroundNoise(data.backgroundNoise || null)

      console.log("[v0] Audio processing complete")
    } catch (error) {
      console.error("[v0] Error processing audio:", error)
      const errorMessage = error instanceof Error ? error.message : "Failed to process audio"
      setTranscript(`Error: ${errorMessage}`)
      setEmotion("error")
    } finally {
      setIsProcessing(false)
    }
  }

  const visualize = () => {
    if (!analyserRef.current || !canvasRef.current) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const analyser = analyserRef.current
    const bufferLength = analyser.frequencyBinCount
    const dataArray = new Uint8Array(bufferLength)

    const draw = () => {
      animationRef.current = requestAnimationFrame(draw)
      analyser.getByteTimeDomainData(dataArray)

      ctx.fillStyle = "rgb(15, 23, 42)"
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      ctx.lineWidth = 2
      ctx.strokeStyle = "rgb(99, 102, 241)"
      ctx.beginPath()

      const sliceWidth = canvas.width / bufferLength
      let x = 0

      for (let i = 0; i < bufferLength; i++) {
        const v = dataArray[i] / 128.0
        const y = (v * canvas.height) / 2

        if (i === 0) {
          ctx.moveTo(x, y)
        } else {
          ctx.lineTo(x, y)
        }

        x += sliceWidth
      }

      ctx.lineTo(canvas.width, canvas.height / 2)
      ctx.stroke()

      // Calculate audio level
      const sum = dataArray.reduce((a, b) => a + Math.abs(b - 128), 0)
      const average = sum / bufferLength
      setAudioLevel(average)
    }

    draw()
  }

  useEffect(() => {
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
      if (audioContextRef.current) {
        audioContextRef.current.close()
      }
    }
  }, [])

  return (
    <Card className="p-6">
      <h2 className="text-2xl font-semibold mb-4">Voice Recording & Analysis</h2>

      <div className="mb-6">
        <div className="flex items-center gap-2 mb-2">
          <Languages className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm font-semibold">Language</span>
        </div>
        <Select value={language} onValueChange={setLanguage} disabled={isRecording}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select language" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="en-US">English (US)</SelectItem>
            <SelectItem value="hi-IN">Hindi (हिन्दी)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Waveform Visualization */}
      <div className="mb-6 bg-slate-900 rounded-lg overflow-hidden">
        <canvas ref={canvasRef} width={800} height={200} className="w-full h-[200px]" />
      </div>

      {/* Audio Level Indicator */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-muted-foreground">Audio Level</span>
          <span className="text-sm font-mono">{Math.round(audioLevel)}%</span>
        </div>
        <div className="h-2 bg-secondary rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-100"
            style={{ width: `${Math.min(audioLevel * 2, 100)}%` }}
          />
        </div>
      </div>

      {/* Controls */}
      <div className="flex gap-3 mb-6">
        {!isRecording ? (
          <Button onClick={startRecording} size="lg" className="flex-1" disabled={isProcessing}>
            <Mic className="w-5 h-5 mr-2" />
            {isProcessing ? "Processing..." : "Start Recording"}
          </Button>
        ) : (
          <>
            <Button onClick={togglePause} variant="outline" size="lg">
              {isPaused ? <Play className="w-5 h-5" /> : <Pause className="w-5 h-5" />}
            </Button>
            <Button onClick={stopRecording} variant="destructive" size="lg" className="flex-1">
              <Square className="w-5 h-5 mr-2" />
              Stop Recording
            </Button>
          </>
        )}
      </div>

      {/* Results */}
      {transcript && (
        <div className="space-y-4">
          <div>
            <h3 className="text-sm font-semibold mb-2">Transcript</h3>
            <p className="text-sm bg-secondary p-3 rounded-lg">{transcript}</p>
          </div>

          {emotion && emotion !== "error" && (
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold">Detected Emotion:</span>
              <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full text-sm font-medium">
                {emotion}
              </span>
            </div>
          )}

          {backgroundNoise && backgroundNoise !== "unknown" && (
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold">Background:</span>
              <span className="px-3 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-full text-sm font-medium">
                {backgroundNoise}
              </span>
            </div>
          )}
        </div>
      )}
    </Card>
  )
}
