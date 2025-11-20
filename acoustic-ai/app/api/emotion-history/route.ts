import { NextResponse } from "next/server"

export async function GET() {
  try {
    // Mock data - in production, fetch from database
    const mockData = {
      currentMood: "happy",
      stressLevel: 35,
      history: [
        { emotion: "neutral", confidence: 0.92, timestamp: Date.now() - 300000 },
        { emotion: "happy", confidence: 0.85, timestamp: Date.now() - 240000 },
        { emotion: "surprised", confidence: 0.78, timestamp: Date.now() - 180000 },
        { emotion: "happy", confidence: 0.91, timestamp: Date.now() - 120000 },
        { emotion: "neutral", confidence: 0.88, timestamp: Date.now() - 60000 },
      ],
    }

    return NextResponse.json(mockData)
  } catch (error) {
    console.error("[v0] Error fetching emotion history:", error)
    return NextResponse.json({ error: "Failed to fetch emotion history" }, { status: 500 })
  }
}
