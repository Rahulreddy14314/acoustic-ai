"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Download, Calendar } from "lucide-react"
import { useState, useEffect } from "react"

interface Session {
  id: string
  date: string
  duration: number
  avgEmotion: string
  summary: string
}

export function SessionHistory() {
  const [sessions, setSessions] = useState<Session[]>([])

  useEffect(() => {
    const fetchSessions = async () => {
      try {
        const response = await fetch("/api/sessions")
        const data = await response.json()
        setSessions(data.sessions || [])
      } catch (error) {
        console.error("[v0] Error fetching sessions:", error)
      }
    }

    fetchSessions()
  }, [])

  const downloadReport = async (sessionId: string) => {
    try {
      const response = await fetch(`/api/sessions/${sessionId}/report`)
      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `acoustic-ai-report-${sessionId}.pdf`
      a.click()
    } catch (error) {
      console.error("[v0] Error downloading report:", error)
    }
  }

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-semibold">Session History</h2>
        <Calendar className="w-5 h-5 text-muted-foreground" />
      </div>

      <div className="space-y-3">
        {sessions.length > 0 ? (
          sessions.map((session) => (
            <div key={session.id} className="p-4 bg-secondary rounded-lg hover:bg-secondary/80 transition-colors">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <div className="font-semibold text-sm">
                    {new Date(session.date).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </div>
                  <div className="text-xs text-muted-foreground">{session.duration} minutes</div>
                </div>
                <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded text-xs font-medium capitalize">
                  {session.avgEmotion}
                </span>
              </div>
              <p className="text-sm text-muted-foreground mb-3">{session.summary}</p>
              <Button
                variant="outline"
                size="sm"
                className="w-full bg-transparent"
                onClick={() => downloadReport(session.id)}
              >
                <Download className="w-3 h-3 mr-2" />
                Download Report
              </Button>
            </div>
          ))
        ) : (
          <div className="text-center py-8">
            <p className="text-sm text-muted-foreground">No sessions yet</p>
            <p className="text-xs text-muted-foreground mt-1">Start recording to create your first session</p>
          </div>
        )}
      </div>
    </Card>
  )
}
