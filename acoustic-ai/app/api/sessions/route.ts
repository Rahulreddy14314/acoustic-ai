import { NextResponse } from "next/server"

export async function GET() {
  try {
    // Mock data - in production, fetch from database
    const mockSessions = {
      sessions: [
        {
          id: "1",
          date: new Date(Date.now() - 86400000).toISOString(),
          duration: 15,
          avgEmotion: "happy",
          summary: "Positive session with high energy levels and good focus throughout.",
        },
        {
          id: "2",
          date: new Date(Date.now() - 172800000).toISOString(),
          duration: 22,
          avgEmotion: "neutral",
          summary: "Balanced emotional state with moderate stress levels.",
        },
        {
          id: "3",
          date: new Date(Date.now() - 259200000).toISOString(),
          duration: 18,
          avgEmotion: "calm",
          summary: "Relaxed session with low stress indicators and steady mood.",
        },
      ],
    }

    return NextResponse.json(mockSessions)
  } catch (error) {
    console.error("[v0] Error fetching sessions:", error)
    return NextResponse.json({ error: "Failed to fetch sessions" }, { status: 500 })
  }
}
