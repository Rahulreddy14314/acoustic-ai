import { type NextRequest, NextResponse } from "next/server"
import { GoogleGenerativeAI } from "@google/generative-ai"

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GEMINI_API_KEY || "")

export async function POST(request: NextRequest) {
  try {
    const { message, history } = await request.json()

    if (!process.env.GOOGLE_GEMINI_API_KEY) {
      return NextResponse.json({ error: "Google Gemini API key not configured" }, { status: 500 })
    }

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" })

    const context =
      "You are Acoustic AI, an empathetic AI assistant that understands emotions. " +
      "Respond with warmth and understanding. Keep responses concise and supportive."

    const prompt = `${context}\n\nUser: ${message}\n\nAssistant:`

    console.log("[v0] Generating chat response with Gemini")
    const result = await model.generateContent(prompt)
    const response = await result.response
    const text = response.text()

    console.log("[v0] Chat response generated successfully")

    return NextResponse.json({
      response: text,
      emotion: "empathetic",
    })
  } catch (error) {
    console.error("[v0] Error in chat:", error)
    return NextResponse.json(
      {
        error: "Failed to process chat",
        response:
          "I'm having trouble connecting right now. Please make sure your Google Gemini API key is configured correctly.",
        emotion: "neutral",
      },
      { status: 500 },
    )
  }
}
