"use client"

import { Card } from "@/components/ui/card"
import { useEffect, useState } from "react"

interface EmotionData {
  emotion: string
  confidence: number
  timestamp: number
}

export function EmotionDashboard() {
  const [emotionHistory, setEmotionHistory] = useState<EmotionData[]>([])
  const [currentMood, setCurrentMood] = useState<string>("neutral")
  const [stressLevel, setStressLevel] = useState(0)

  useEffect(() => {
    // Fetch emotion history from API
    const fetchEmotionHistory = async () => {
      try {
        const response = await fetch("/api/emotion-history")
        const data = await response.json()
        setEmotionHistory(data.history || [])
        setCurrentMood(data.currentMood || "neutral")
        setStressLevel(data.stressLevel || 0)
      } catch (error) {
        console.error("[v0] Error fetching emotion history:", error)
      }
    }

    fetchEmotionHistory()
    const interval = setInterval(fetchEmotionHistory, 5000)
    return () => clearInterval(interval)
  }, [])

  const emotionColors: Record<string, string> = {
    happy: "bg-yellow-500",
    sad: "bg-blue-500",
    angry: "bg-red-500",
    neutral: "bg-gray-500",
    surprised: "bg-purple-500",
    fearful: "bg-orange-500",
    disgusted: "bg-green-500",
  }

  const emotionEmojis: Record<string, string> = {
    happy: "😊",
    sad: "😢",
    angry: "😠",
    neutral: "😐",
    surprised: "😲",
    fearful: "😨",
    disgusted: "🤢",
  }

  return (
    <Card className="p-6">
      <h2 className="text-2xl font-semibold mb-4">Emotion Analysis Dashboard</h2>

      {/* Current Mood */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 p-4 rounded-lg">
          <div className="text-sm text-muted-foreground mb-1">Current Mood</div>
          <div className="flex items-center gap-2">
            <span className="text-3xl">{emotionEmojis[currentMood] || "😐"}</span>
            <span className="text-2xl font-bold capitalize">{currentMood}</span>
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950/30 dark:to-pink-950/30 p-4 rounded-lg">
          <div className="text-sm text-muted-foreground mb-1">Stress Level</div>
          <div className="flex items-center gap-3">
            <div className="flex-1">
              <div className="h-3 bg-white dark:bg-gray-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-green-500 via-yellow-500 to-red-500 transition-all duration-500"
                  style={{ width: `${stressLevel}%` }}
                />
              </div>
            </div>
            <span className="text-xl font-bold">{stressLevel}%</span>
          </div>
        </div>
      </div>

      {/* Emotion Timeline */}
      <div>
        <h3 className="text-sm font-semibold mb-3">Recent Emotion Timeline</h3>
        <div className="space-y-2">
          {emotionHistory.length > 0 ? (
            emotionHistory.slice(-10).map((item, index) => (
              <div key={index} className="flex items-center gap-3">
                <div className="text-xs text-muted-foreground w-16">
                  {new Date(item.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </div>
                <div className="flex-1 flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${emotionColors[item.emotion] || "bg-gray-500"}`} />
                  <span className="text-sm capitalize">{item.emotion}</span>
                </div>
                <div className="text-xs text-muted-foreground">{Math.round(item.confidence * 100)}% confidence</div>
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">
              No emotion data yet. Start recording to see your emotional timeline.
            </p>
          )}
        </div>
      </div>

      {/* Mental State Indicators */}
      <div className="mt-6 grid grid-cols-3 gap-3">
        <div className="text-center p-3 bg-secondary rounded-lg">
          <div className="text-2xl font-bold text-blue-600">72</div>
          <div className="text-xs text-muted-foreground">Energy Level</div>
        </div>
        <div className="text-center p-3 bg-secondary rounded-lg">
          <div className="text-2xl font-bold text-green-600">85</div>
          <div className="text-xs text-muted-foreground">Focus Score</div>
        </div>
        <div className="text-center p-3 bg-secondary rounded-lg">
          <div className="text-2xl font-bold text-purple-600">68</div>
          <div className="text-xs text-muted-foreground">Wellness</div>
        </div>
      </div>
    </Card>
  )
}
