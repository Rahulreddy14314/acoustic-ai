import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  console.log("[v0] Processing audio request")

  try {
    const formData = await request.formData()
    const audioFile = formData.get("audio") as File
    const language = (formData.get("language") as string) || "en-US"

    if (!audioFile) {
      console.log("[v0] No audio file in request")
      return NextResponse.json({ error: "No audio file provided" }, { status: 400 })
    }

    console.log("[v0] Audio file received:", audioFile.type, audioFile.size, "bytes")
    console.log("[v0] Language:", language)

    const buffer = Buffer.from(await audioFile.arrayBuffer())
    console.log("[v0] Buffer created, size:", buffer.length)

    // Get transcription with selected language
    const transcript = await transcribeAudio(buffer, audioFile.type, language)
    console.log("[v0] Transcript:", transcript)

    // Analyze audio features
    const audioAnalysis = analyzeAudioFeatures(buffer)
    console.log("[v0] Audio analysis:", audioAnalysis)

    return NextResponse.json({
      transcript,
      emotion: audioAnalysis.emotion,
      confidence: audioAnalysis.confidence,
      backgroundNoise: audioAnalysis.backgroundNoise,
      mentalState: audioAnalysis.mentalState,
    })
  } catch (error) {
    console.error("[v0] Error processing audio:", error)

    let errorMessage = "Unknown error"
    let errorDetails = ""

    if (error instanceof Error) {
      errorMessage = error.message
      errorDetails = error.stack || ""
      console.error("[v0] Error message:", error.message)
    }

    return NextResponse.json(
      {
        error: "Failed to process audio",
        message: errorMessage,
        details: errorDetails,
        transcript: `Error: ${errorMessage}`,
        emotion: "neutral",
        confidence: 0,
        backgroundNoise: "unknown",
        mentalState: { stress: 50, energy: 50, focus: 50 },
      },
      { status: 500 },
    )
  }
}

async function transcribeAudio(audioBuffer: Buffer, mimeType: string, languageCode: string): Promise<string> {
  try {
    const apiKey = process.env.GOOGLE_API_KEY

    if (!apiKey) {
      console.log("[v0] GOOGLE_API_KEY not configured, using mock transcript")
      return "Speech recognition requires GOOGLE_API_KEY environment variable. Please add your Google Cloud API key in the Vars section."
    }

    // Determine encoding from MIME type
    let encoding = "WEBM_OPUS"
    if (mimeType.includes("ogg")) {
      encoding = "OGG_OPUS"
    } else if (mimeType.includes("wav")) {
      encoding = "LINEAR16"
    }

    const requestBody = {
      config: {
        encoding,
        sampleRateHertz: 48000,
        languageCode,
        enableAutomaticPunctuation: true,
        model: "default",
      },
      audio: {
        content: audioBuffer.toString("base64"),
      },
    }

    console.log("[v0] Calling Google Speech API REST endpoint with language:", languageCode)
    console.log("[v0] Audio size:", audioBuffer.length, "bytes")

    const response = await fetch(`https://speech.googleapis.com/v1/speech:recognize?key=${apiKey}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestBody),
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error("[v0] Speech API error:", response.status, errorText)
      throw new Error(`Speech API returned ${response.status}: ${errorText}`)
    }

    const data = await response.json()
    console.log("[v0] Speech API response received")
    console.log("[v0] Results count:", data.results?.length || 0)

    if (data.results && data.results.length > 0) {
      const transcription = data.results
        .map((result: any) => result.alternatives?.[0]?.transcript)
        .filter(Boolean)
        .join("\n")

      if (transcription) {
        console.log("[v0] Transcription successful:", transcription.substring(0, 100))
        return transcription
      }
    }

    console.log("[v0] No speech detected in audio")
    return "No speech detected in the audio. Please try speaking louder or closer to the microphone."
  } catch (error: any) {
    console.error("[v0] Transcription error:", error)
    console.error("[v0] Error message:", error?.message)

    if (error?.message?.includes("400")) {
      return "Invalid audio format. The audio could not be processed by the Speech API. Try using a different microphone or browser."
    } else if (error?.message?.includes("403")) {
      return "Permission denied. Please check your GOOGLE_API_KEY and ensure the Speech-to-Text API is enabled in your Google Cloud project."
    } else if (error?.message?.includes("401")) {
      return "Authentication failed. Please verify your GOOGLE_API_KEY environment variable."
    } else if (error?.message) {
      return `Speech recognition error: ${error.message}`
    }

    return "Speech recognition is currently unavailable. Please check your Google Cloud configuration."
  }
}

function analyzeAudioFeatures(audioBuffer: Buffer) {
  try {
    console.log("[v0] Analyzing audio features")

    // For compressed formats like webm/opus, we can't directly analyze samples
    // Instead, use buffer statistics as a proxy for audio features
    const bufferSize = audioBuffer.length
    let sum = 0
    let maxValue = 0
    let zeroCrossings = 0
    let prevValue = 0

    // Sample every 100th byte to get a rough estimate
    const sampleInterval = Math.max(1, Math.floor(bufferSize / 1000))

    for (let i = 0; i < bufferSize; i += sampleInterval) {
      const value = audioBuffer[i]
      sum += Math.abs(value - 128) // Center around 128
      maxValue = Math.max(maxValue, Math.abs(value - 128))

      if ((prevValue >= 128 && value < 128) || (prevValue < 128 && value >= 128)) {
        zeroCrossings++
      }
      prevValue = value
    }

    const sampleCount = Math.floor(bufferSize / sampleInterval)
    const avgAmplitude = sum / sampleCount
    const energy = avgAmplitude / 128
    const zcr = zeroCrossings / sampleCount

    console.log("[v0] Audio metrics - Energy:", energy.toFixed(3), "ZCR:", zcr.toFixed(3), "Max:", maxValue)

    // Estimate emotion based on audio features
    let emotion = "neutral"
    let stress = 50
    let energyLevel = 50

    if (energy > 0.4 && zcr > 0.3) {
      emotion = "excited"
      stress = 70
      energyLevel = 80
    } else if (energy < 0.15) {
      emotion = "calm"
      stress = 30
      energyLevel = 40
    } else if (zcr > 0.4) {
      emotion = "anxious"
      stress = 75
      energyLevel = 60
    } else if (energy > 0.25) {
      emotion = "happy"
      stress = 40
      energyLevel = 70
    }

    // Estimate background noise
    const noiseLevel = maxValue / 128
    let backgroundNoise = "quiet"
    if (noiseLevel > 0.7) {
      backgroundNoise = "loud"
    } else if (noiseLevel > 0.4) {
      backgroundNoise = "moderate"
    }

    console.log("[v0] Detected emotion:", emotion, "Noise:", backgroundNoise)

    return {
      emotion,
      confidence: 0.75,
      backgroundNoise,
      mentalState: {
        stress,
        energy: energyLevel,
        focus: 100 - stress,
      },
    }
  } catch (error) {
    console.error("[v0] Audio analysis error:", error)
    return {
      emotion: "neutral",
      confidence: 0.5,
      backgroundNoise: "unknown",
      mentalState: {
        stress: 50,
        energy: 50,
        focus: 50,
      },
    }
  }
}
