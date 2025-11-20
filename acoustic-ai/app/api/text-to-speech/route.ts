import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { text } = await request.json()

    if (!text) {
      return NextResponse.json({ error: "No text provided" }, { status: 400 })
    }

    const apiKey = process.env.GOOGLE_API_KEY

    if (!apiKey) {
      return NextResponse.json(
        { error: "GOOGLE_API_KEY not configured. Please add your Google Cloud API key in the Vars section." },
        { status: 500 },
      )
    }

    const requestBody = {
      input: { text },
      voice: {
        languageCode: "en-US",
        name: "en-US-Neural2-F",
        ssmlGender: "FEMALE",
      },
      audioConfig: {
        audioEncoding: "MP3",
        speakingRate: 1.0,
        pitch: 0.0,
      },
    }

    console.log("[v0] Calling Google Text-to-Speech API REST endpoint")

    const response = await fetch(`https://texttospeech.googleapis.com/v1/text:synthesize?key=${apiKey}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestBody),
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error("[v0] TTS API error:", response.status, errorText)
      throw new Error(`TTS API returned ${response.status}: ${errorText}`)
    }

    const data = await response.json()

    if (!data.audioContent) {
      throw new Error("No audio content generated")
    }

    // Convert base64 audio to buffer
    const audioBuffer = Buffer.from(data.audioContent, "base64")

    console.log("[v0] TTS audio generated successfully, size:", audioBuffer.length)

    // Return audio as MP3
    return new NextResponse(audioBuffer, {
      headers: {
        "Content-Type": "audio/mpeg",
        "Content-Length": audioBuffer.length.toString(),
      },
    })
  } catch (error) {
    console.error("[v0] Error in text-to-speech:", error)
    return NextResponse.json(
      {
        error: "Failed to generate speech",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
