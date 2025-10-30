"use client"

import React, { useState, useEffect, useRef } from "react"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { MessageCircle, User, Send } from "lucide-react"

interface StaffChatMessage {
  id: string
  message: string
  sender: "player" | "staff"
  sender_name: string
  player_id: number
  timestamp: string
}

interface WorkingStaffChatProps {
  staffId?: string
  staffName?: string
}

export default function WorkingStaffChat({ staffId = "1", staffName = "Staff Member" }: WorkingStaffChatProps) {
  const [messages, setMessages] = useState<StaffChatMessage[]>([])
  const [newMessage, setNewMessage] = useState("")
  const [isConnected, setIsConnected] = useState(false)
  const [isSending, setIsSending] = useState(false)
  const [debugInfo, setDebugInfo] = useState("Initializing...")
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const pusherRef = useRef<any>(null)

  const selectedPlayerId = 29
  const selectedPlayerName = "Vignesh Gana"

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    const forceInit = async () => {
      try {
        setDebugInfo("Loading existing messages...")

        const response = await fetch(`/api/push-notifications/${selectedPlayerId}`)
        if (response.ok) {
          const existingMessages = await response.json()
          const formatted = existingMessages.map((msg: any, idx: number) => ({
            id: msg.id || `existing-${idx}`,
            message: msg.message || msg.messageText || "No content",
            sender: msg.sender === "player" ? "player" : "staff",
            sender_name: msg.sender_name || (msg.sender === "player" ? selectedPlayerName : staffName),
            player_id: selectedPlayerId,
            timestamp: msg.timestamp || new Date().toISOString(),
          }))

          setMessages(formatted)
          setDebugInfo(`Loaded ${formatted.length} messages. Connecting to Pusher...`)
        }

        const PusherJS = (await import("pusher-js")).default
        const key = process.env.NEXT_PUBLIC_PUSHER_KEY || "81b98cb04ef7aeef2baa"
        const cluster = process.env.NEXT_PUBLIC_PUSHER_CLUSTER || "ap2"
        const pusher = new PusherJS(key, { cluster, forceTLS: true })

        pusherRef.current = pusher

        pusher.connection.bind("connected", () => {
          setIsConnected(true)
          setDebugInfo(`Connected! Monitoring player ${selectedPlayerId}`)
        })

        pusher.connection.bind("error", (error: any) => {
          setDebugInfo(`Connection error: ${error?.message || "Unknown"}`)
        })

        const channel = pusher.subscribe("staff-portal")

        channel.bind("new-player-message", (data: any) => {
          const newMsg: StaffChatMessage = {
            id: data.id || `msg-${Date.now()}-${Math.random()}`,
            message: data.message || data.messageText || "No message content",
            sender: "player",
            sender_name: data.sender_name || data.playerName || selectedPlayerName,
            player_id: data.player_id || data.playerId || selectedPlayerId,
            timestamp: data.timestamp || new Date().toISOString(),
          }

          setMessages((prev) => {
            const exists = prev.some((m) => m.id === newMsg.id)
            if (exists) return prev
            const updated = [...prev, newMsg]
            setTimeout(scrollToBottom, 50)
            return updated
          })

          setDebugInfo(`New message from ${newMsg.sender_name}`)
        })

        setDebugInfo("Pusher connection established. Ready for messages.")
      } catch (error) {
        setDebugInfo(`Error: ${error}` as any)
      }
    }

    forceInit()

    return () => {
      if (pusherRef.current) {
        pusherRef.current.unsubscribe("staff-portal")
        pusherRef.current.disconnect()
      }
    }
  }, [selectedPlayerId, selectedPlayerName, staffName])

  const handleSendMessage = async () => {
    if (!newMessage.trim() || isSending) return

    setIsSending(true)
    try {
      const response = await fetch("/api/unified-chat/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          player_id: selectedPlayerId,
          player_name: selectedPlayerName,
          message: newMessage,
          sender: "staff",
          sender_name: staffName,
          staff_id: staffId,
          gre_staff_name: staffName,
        }),
      })

      if (response.ok) {
        const responseData = await response.json()
        const staffMsg: StaffChatMessage = {
          id: responseData.id || `staff-${Date.now()}`,
          message: newMessage,
          sender: "staff",
          sender_name: staffName,
          player_id: selectedPlayerId,
          timestamp: new Date().toISOString(),
        }

        setMessages((prev) => [...prev, staffMsg])
        setNewMessage("")
        setDebugInfo(`Sent as ${staffName}`)
      }
    } catch (error) {
      setDebugInfo(`Send error: ${error}` as any)
    }
    setIsSending(false)
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <Card className="lg:col-span-1 bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-white">
            <User className="h-4 w-4" />
            Active Player
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="p-3 rounded bg-indigo-600">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-bold text-white">{selectedPlayerName}</p>
                <p className="text-indigo-200 text-sm">Player ID: {selectedPlayerId}</p>
              </div>
              <Badge variant={isConnected ? "default" : "destructive"}>
                {isConnected ? "Connected" : "Connecting..."}
              </Badge>
            </div>
          </div>
          <div className="text-xs text-gray-400 mt-3">{debugInfo}</div>
        </CardContent>
      </Card>

      <Card className="lg:col-span-2 bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-white">
            <MessageCircle className="h-4 w-4" />
            Real-Time Chat
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="h-96 overflow-y-auto space-y-3 bg-gray-900 p-4 rounded">
            {messages.length === 0 ? (
              <div className="text-center text-gray-400 py-8">
                <MessageCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-lg">No messages yet</p>
                <p className="text-sm mt-2 text-indigo-400">Waiting for player messages...</p>
              </div>
            ) : (
              messages.map((message, index) => (
                <div
                  key={`${message.id}-${index}`}
                  className={`flex ${message.sender === "staff" ? "justify-end" : "justify-start"} mb-3`}
                >
                  <div
                    className={`max-w-xs lg:max-w-md px-4 py-3 rounded-lg shadow ${
                      message.sender === "staff"
                        ? "bg-white/10 text-white border border-white/20"
                        : "bg-green-600 text-white border-2 border-yellow-400"
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-sm font-bold">{message.sender_name}</span>
                      <span className="text-xs opacity-70">
                        {new Date(message.timestamp).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                      </span>
                      <span className={`${message.sender === "staff" ? "bg-gray-700" : "bg-green-800"} text-xs px-2 py-1 rounded font-bold`}>
                        {message.sender === "staff" ? "STAFF" : "PLAYER"}
                      </span>
                    </div>
                    <p className="text-sm">{message.message}</p>
                  </div>
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="flex gap-2">
            <Input
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type your reply..."
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault()
                  handleSendMessage()
                }
              }}
              disabled={isSending || !isConnected}
              className="bg-gray-700 border-gray-600 text-gray-100"
            />
            <Button onClick={handleSendMessage} disabled={isSending || !isConnected || !newMessage.trim()} className="px-4">
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}


