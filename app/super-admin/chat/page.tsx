"use client"

import { Card, CardContent } from "@/components/ui/card"
import { MessageCircle } from "lucide-react"

export default function ChatPage() {
  return (
    <div className="w-full max-w-none overflow-x-hidden min-h-screen">
      <header className="bg-gray-800 border-b border-gray-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-yellow-400">Real-Time Chat</h1>
            <p className="text-gray-400 text-sm mt-1">Communicate with players and staff members</p>
          </div>
        </div>
      </header>

      <main className="p-6">
        <Card className="bg-gray-800 border-gray-700 h-[calc(100vh-200px)]">
          <CardContent className="p-6 h-full flex flex-col items-center justify-center">
            <MessageCircle className="w-16 h-16 text-gray-600 mb-4" />
            <h2 className="text-xl font-semibold text-gray-300 mb-2">Chat System</h2>
            <p className="text-gray-500 text-center max-w-md">
              Real-time chat functionality will be implemented here. This will allow communication between staff and players.
            </p>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}

