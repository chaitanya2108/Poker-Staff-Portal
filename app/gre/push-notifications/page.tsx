"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Send, MessageSquare } from "lucide-react"

export default function GREPushNotificationsPage() {
  const [title, setTitle] = useState("")
  const [message, setMessage] = useState("")
  const [sending, setSending] = useState(false)
  const [status, setStatus] = useState<string | null>(null)

  const handleSend = async () => {
    if (!title.trim() || !message.trim()) {
      setStatus("Please provide both title and message")
      return
    }
    setSending(true)
    setStatus(null)
    try {
      const res = await fetch("/api/pusher-chat/test-notification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: title.trim(), message: message.trim() }),
      })
      const data = await res.json()
      if (data?.success) setStatus("Notification sent successfully")
      else setStatus("Failed to send notification")
      setTitle("")
      setMessage("")
    } catch (e) {
      setStatus("Error while sending notification")
    }
    setSending(false)
  }

  return (
    <div className="w-full max-w-none overflow-x-hidden min-h-screen p-6">
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-white">
            <MessageSquare className="w-5 h-5" />
            Push Notifications
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-gray-300 text-sm">Title</label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} className="bg-gray-700 border-gray-600 text-white mt-1" placeholder="Enter notification title" />
          </div>
          <div>
            <label className="text-gray-300 text-sm">Message</label>
            <Textarea value={message} onChange={(e) => setMessage(e.target.value)} className="bg-gray-700 border-gray-600 text-white mt-1" rows={4} placeholder="Enter your message" />
          </div>
          <div className="flex justify-end">
            <Button onClick={handleSend} disabled={sending || !title.trim() || !message.trim()} className="bg-yellow-500 hover:bg-yellow-600 text-black">
              <Send className="w-4 h-4 mr-2" />
              {sending ? "Sending..." : "Send Test Notification"}
            </Button>
          </div>
          {status && <p className="text-sm text-gray-300">{status}</p>}
        </CardContent>
      </Card>
    </div>
  )
}


