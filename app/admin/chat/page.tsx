"use client"

import { useState, useEffect, useRef } from "react"
import { MessageCircle, Send, Users, Phone, CheckCircle, ArrowUp } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { ToastProvider, useToast } from "@/components/ui/toast"

// Mock data for chat
const mockChats = [
  { 
    id: '1', 
    name: 'itshakr verifiedr', 
    email: 'itshakverifiedr@gmail.com', 
    playerId: '77',
    lastMessage: 'hi2', 
    lastMessageTime: '12:14 AM', 
    status: 'RESOLVED',
    priority: 'NORMAL',
    unreadCount: 0
  },
  { 
    id: '2', 
    name: 'itshakr verifiedr', 
    email: 'itshakverifiedr@gmail.com', 
    playerId: '77',
    lastMessage: 'hi', 
    lastMessageTime: '12:01 AM', 
    status: 'RESOLVED',
    priority: 'NORMAL',
    unreadCount: 0
  },
  { 
    id: '3', 
    name: 'John Player', 
    email: 'john@example.com', 
    playerId: '45',
    lastMessage: 'I need help with my account', 
    lastMessageTime: '11:30 PM', 
    status: 'ACTIVE',
    priority: 'HIGH',
    unreadCount: 2
  },
  { 
    id: '4', 
    name: 'Jane Player', 
    email: 'jane@example.com', 
    playerId: '46',
    lastMessage: 'Can you check my balance?', 
    lastMessageTime: '10:15 PM', 
    status: 'PENDING',
    priority: 'NORMAL',
    unreadCount: 1
  },
]

const mockMessages = [
  { id: '1', sender: 'itshakr verifiedr', message: 'hi2', timestamp: new Date('2024-01-20T00:14:00'), isStaff: false },
  { id: '2', sender: 'Guest Relation Executive', message: 'Give me a moment', timestamp: new Date('2024-01-20T00:29:00'), isStaff: true },
  { id: '3', sender: 'Guest Relation Executive', message: 'hi', timestamp: new Date('2024-01-20T00:31:00'), isStaff: true },
  { id: '4', sender: 'Guest Relation Executive', message: 'hi', timestamp: new Date('2024-01-20T00:38:00'), isStaff: true },
]

interface Chat {
  id: string
  name: string
  email: string
  playerId: string
  lastMessage: string
  lastMessageTime: string
  status: 'PENDING' | 'ACTIVE' | 'RESOLVED'
  priority: 'NORMAL' | 'HIGH' | 'URGENT'
  unreadCount: number
}

interface Message {
  id: string
  sender: string
  message: string
  timestamp: Date
  isStaff: boolean
}

function ChatPageContent() {
  const { showToast } = useToast()
  const [chats, setChats] = useState<Chat[]>([])
  const [selectedChat, setSelectedChat] = useState<Chat | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [newMessage, setNewMessage] = useState('')
  const [activeTab, setActiveTab] = useState<'pending' | 'active' | 'recent'>('recent')
  const [chatStatus, setChatStatus] = useState<'NORMAL' | 'RESOLVED'>('RESOLVED')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    fetchChats()
  }, [])

  useEffect(() => {
    if (selectedChat) {
      fetchMessages(selectedChat.id)
    }
  }, [selectedChat])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const fetchChats = async () => {
    try {
      setChats(mockChats)
    } catch (error: any) {
      console.error('Failed to fetch chats:', error)
      setChats(mockChats)
    }
  }

  const fetchMessages = async (chatId: string) => {
    try {
      setMessages(mockMessages)
    } catch (error: any) {
      console.error('Failed to fetch messages:', error)
      setMessages(mockMessages)
    }
  }

  const handleSendMessage = () => {
    if (!newMessage.trim() || !selectedChat) return

    const message: Message = {
      id: String(Date.now()),
      sender: 'Admin',
      message: newMessage,
      timestamp: new Date(),
      isStaff: true
    }

    setMessages([...messages, message])
    setNewMessage('')
  }

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const formatTime = (date: Date): string => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  const filteredChats = chats.filter(chat => {
    if (activeTab === 'pending') return chat.status === 'PENDING'
    if (activeTab === 'active') return chat.status === 'ACTIVE'
    return chat.status === 'RESOLVED' || chat.status === 'ACTIVE'
  })

  return (
    <div className="w-full max-w-none overflow-x-hidden min-h-screen bg-gray-900">
      {/* Status Bar */}
      <div className="bg-green-600 text-white px-6 py-2 flex items-center">
        <ArrowUp className="w-4 h-4 mr-2" />
        <span className="text-sm">All Systems Operational</span>
      </div>

      {/* Header */}
      <div className="bg-gray-900 px-6 py-6">
        <div className="flex items-center justify-center">
          <div className="flex items-center space-x-3">
            <MessageCircle className="w-8 h-8" style={{ color: '#8B5CF6' }} />
            <h1 className="text-4xl font-bold" style={{ color: '#A78BFA' }}>
              Enhanced Chat System
            </h1>
            <Badge className="bg-purple-600 text-white px-3 py-1 rounded-full">
              Live
            </Badge>
          </div>
        </div>
        <p className="text-center mt-2" style={{ color: '#94A3B8' }}>
          Real-time player communication portal
        </p>
      </div>

      <main className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-250px)]">
          {/* Left Sidebar */}
          <div className="lg:col-span-1 flex flex-col">
            <Card style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A', borderWidth: '2px', height: '100%', display: 'flex', flexDirection: 'column' }}>
              <CardContent className="p-6 flex-1 flex flex-col">
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <Users className="w-5 h-5" style={{ color: '#F8FAFC' }} />
                      <h2 className="text-xl font-semibold" style={{ color: '#F8FAFC' }}>Chat System</h2>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-sm" style={{ color: '#94A3B8' }}>Connected</span>
                    </div>
                  </div>
                  <p className="text-sm" style={{ color: '#94A3B8' }}>
                    Real-time chat with all players and staff members.
                  </p>
                </div>

                {/* Tabs */}
                <div className="flex space-x-2 mb-6">
                  <button
                    onClick={() => setActiveTab('pending')}
                    className="px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                    style={{
                      backgroundColor: activeTab === 'pending' ? '#13161B' : '#0B0F12',
                      color: activeTab === 'pending' ? '#F8FAFC' : '#94A3B8',
                      borderColor: '#2A2A2A',
                      borderWidth: '1px'
                    }}
                    onMouseEnter={(e) => {
                      if (activeTab !== 'pending') {
                        e.currentTarget.style.backgroundColor = '#13161B'
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (activeTab !== 'pending') {
                        e.currentTarget.style.backgroundColor = '#0B0F12'
                      }
                    }}
                  >
                    Pending: {chats.filter(c => c.status === 'PENDING').length}
                  </button>
                  <button
                    onClick={() => setActiveTab('active')}
                    className="px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                    style={{
                      backgroundColor: activeTab === 'active' ? '#13161B' : '#0B0F12',
                      color: activeTab === 'active' ? '#F8FAFC' : '#94A3B8',
                      borderColor: '#2A2A2A',
                      borderWidth: '1px'
                    }}
                    onMouseEnter={(e) => {
                      if (activeTab !== 'active') {
                        e.currentTarget.style.backgroundColor = '#13161B'
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (activeTab !== 'active') {
                        e.currentTarget.style.backgroundColor = '#0B0F12'
                      }
                    }}
                  >
                    Active: {chats.filter(c => c.status === 'ACTIVE').length}
                  </button>
                  <button
                    onClick={() => setActiveTab('recent')}
                    className="px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                    style={{
                      backgroundColor: activeTab === 'recent' ? '#13161B' : '#0B0F12',
                      color: activeTab === 'recent' ? '#F8FAFC' : '#94A3B8',
                      borderColor: '#2A2A2A',
                      borderWidth: '1px'
                    }}
                    onMouseEnter={(e) => {
                      if (activeTab !== 'recent') {
                        e.currentTarget.style.backgroundColor = '#13161B'
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (activeTab !== 'recent') {
                        e.currentTarget.style.backgroundColor = '#0B0F12'
                      }
                    }}
                  >
                    Recent: {chats.filter(c => c.status === 'RESOLVED' || c.status === 'ACTIVE').length}
                  </button>
                </div>

                {/* Chat List or Empty State */}
                {filteredChats.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center">
                    <MessageCircle className="w-24 h-24 mb-4" style={{ color: '#64748B' }} />
                    <p className="text-lg font-semibold mb-2" style={{ color: '#F8FAFC' }}>No waiting chats</p>
                    <p className="text-sm text-center" style={{ color: '#94A3B8' }}>
                      Chat requests will appear here
                    </p>
                  </div>
                ) : (
                  <div className="flex-1 overflow-y-auto space-y-2">
                    {filteredChats.map((chat) => (
                      <div
                        key={chat.id}
                        onClick={() => setSelectedChat(chat)}
                        style={{
                          padding: '1rem',
                          borderRadius: '0.5rem',
                          cursor: 'pointer',
                          borderWidth: '2px',
                          backgroundColor: selectedChat?.id === chat.id ? '#3B82F6' : '#13161B',
                          borderColor: selectedChat?.id === chat.id ? '#2563EB' : '#2A2A2A',
                        }}
                        onMouseEnter={(e) => {
                          if (selectedChat?.id !== chat.id) {
                            e.currentTarget.style.backgroundColor = '#0B0F12'
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (selectedChat?.id !== chat.id) {
                            e.currentTarget.style.backgroundColor = '#13161B'
                          }
                        }}
                        className="transition-colors"
                      >
                        <div className="flex items-center space-x-3 mb-2">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-600 to-blue-700 flex items-center justify-center text-white font-bold">
                            {chat.name[0].toUpperCase()}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-sm truncate" style={{ color: '#F8FAFC' }}>
                              {chat.name}
                            </p>
                            <p className="text-xs" style={{ color: '#94A3B8' }}>ID: {chat.playerId}</p>
                          </div>
                          <Badge style={{ backgroundColor: '#13161B', color: '#F8FAFC' }} className="text-xs">
                            {chat.priority}
                          </Badge>
                        </div>
                        {chat.status === 'RESOLVED' && (
                          <div className="flex items-center space-x-1 mb-2">
                            <CheckCircle className="w-3 h-3 text-green-500" />
                            <span className="text-xs text-green-500">RESOLVED</span>
                          </div>
                        )}
                        <p className="text-xs truncate mb-1" style={{ color: '#94A3B8' }}>
                          {chat.lastMessage}
                        </p>
                        <p className="text-xs" style={{ color: '#94A3B8' }}>
                          {chat.lastMessageTime}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right Panel */}
          <div className="lg:col-span-2 flex flex-col">
            <Card style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A', borderWidth: '2px', height: '100%', display: 'flex', flexDirection: 'column' }}>
              {selectedChat ? (
                <>
                  {/* Chat Header */}
                  <div className="p-4 border-b" style={{ borderColor: '#2A2A2A' }}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-600 to-blue-700 flex items-center justify-center text-white font-bold">
                          {selectedChat.name[0].toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold" style={{ color: '#F8FAFC' }}>
                            {selectedChat.name}
                          </p>
                          <div className="flex items-center space-x-1 text-sm" style={{ color: '#94A3B8' }}>
                            <MessageCircle className="w-3 h-3" />
                            <span>{selectedChat.email}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button
                          size="sm"
                          style={{
                            backgroundColor: chatStatus === 'NORMAL' ? '#3B82F6' : '#13161B',
                            color: '#F8FAFC',
                            borderColor: '#2A2A2A',
                            borderWidth: '1px'
                          }}
                          onClick={() => setChatStatus('NORMAL')}
                        >
                          NORMAL
                        </Button>
                        <Button
                          size="sm"
                          style={{
                            backgroundColor: chatStatus === 'RESOLVED' ? '#10B981' : '#13161B',
                            color: '#F8FAFC',
                            borderColor: '#2A2A2A',
                            borderWidth: '1px'
                          }}
                          onClick={() => setChatStatus('RESOLVED')}
                        >
                          RESOLVED
                        </Button>
                        <Button
                          size="sm"
                          style={{ backgroundColor: '#13161B', color: '#F8FAFC', borderColor: '#2A2A2A', borderWidth: '1px' }}
                        >
                          <Phone className="w-4 h-4 mr-2" />
                          Call Player
                        </Button>
                      </div>
                    </div>
                  </div>

                  {/* Messages */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {messages.map((message) => (
                      <div
                        key={message.id}
                        className={`flex ${message.isStaff ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className="max-w-[70%] rounded-lg p-3"
                          style={{
                            backgroundColor: message.isStaff ? '#3B82F6' : '#13161B',
                            color: '#F8FAFC',
                            borderColor: '#2A2A2A',
                            borderWidth: message.isStaff ? '0' : '1px'
                          }}
                        >
                          <p>{message.message}</p>
                          <div className="flex items-center space-x-2 mt-1">
                            <p className="text-xs opacity-70">{message.sender}</p>
                            <span className="text-xs opacity-70">{formatTime(message.timestamp)}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Message Input */}
                  <div className="p-4 border-t" style={{ borderColor: '#2A2A2A' }}>
                    {chatStatus === 'RESOLVED' && (
                      <p className="text-sm mb-2 text-red-500">
                        This chat has been resolved. Reopen to continue messaging.
                      </p>
                    )}
                    <p className="text-sm mb-2" style={{ color: '#94A3B8' }}>
                      Message to {selectedChat.name}
                    </p>
                    <div className="flex space-x-2">
                      <Input
                        placeholder="Type your professional response here..."
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        onKeyPress={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault()
                            handleSendMessage()
                          }
                        }}
                        disabled={chatStatus === 'RESOLVED'}
                        className="flex-1"
                        style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A', color: '#F8FAFC' }}
                      />
                      <Button
                        onClick={handleSendMessage}
                        disabled={!newMessage.trim() || chatStatus === 'RESOLVED'}
                        className="bg-blue-600 hover:bg-blue-700 text-white"
                      >
                        <Send className="w-4 h-4 mr-2" />
                        Send
                      </Button>
                    </div>
                  </div>
                </>
              ) : (
                <CardContent className="h-full flex flex-col items-center justify-center">
                  <div className="w-32 h-32 rounded-full bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center mb-6">
                    <MessageCircle className="w-16 h-16 text-white" />
                  </div>
                  <h2 className="text-2xl font-semibold mb-2" style={{ color: '#F8FAFC' }}>Welcome to Chat Support.</h2>
                  <p className="text-sm text-center max-w-md mb-6" style={{ color: '#94A3B8' }}>
                    Select a chat request from the sidebar to start communicating with players. All conversations are real-time and securely monitored.
                  </p>
                  <div className="bg-blue-600 rounded-lg p-4 max-w-md">
                    <p className="text-sm font-semibold mb-1" style={{ color: '#F8FAFC' }}>Pro Tip:</p>
                    <p className="text-sm" style={{ color: '#F8FAFC' }}>
                      Use professional language and respond promptly to maintain excellent customer service.
                    </p>
                  </div>
                </CardContent>
              )}
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}

export default function ChatPage() {
  return (
    <ToastProvider>
      <ChatPageContent />
    </ToastProvider>
  )
}
