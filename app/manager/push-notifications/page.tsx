"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Bell, Send, Users, Smartphone } from "lucide-react"

const mockNotifications = [
  { id: '1', title: 'Welcome Bonus', message: 'Get 100% bonus on your first deposit!', target: 'all', sent_at: new Date().toISOString(), status: 'sent' },
  { id: '2', title: 'Tournament Alert', message: 'Friday Night Tournament starts in 1 hour', target: 'verified_players', sent_at: new Date(Date.now() - 3600000).toISOString(), status: 'sent' },
]

export default function PushNotificationsPage() {
  return (
    <div className="w-full max-w-none overflow-x-hidden min-h-screen">
      <header className="bg-gray-800 border-b border-gray-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-green-400">Push Notifications</h1>
            <p className="text-gray-400 text-sm mt-1">Send push notifications to players</p>
          </div>
        </div>
      </header>

      <main className="p-6 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="bg-gradient-to-br from-green-600 to-green-700 border-0 lg:col-span-1">
            <CardContent className="p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm opacity-90">Total Sent</p>
                  <p className="text-3xl font-bold">{mockNotifications.length}</p>
                </div>
                <Bell className="w-8 h-8 opacity-80" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-blue-600 to-blue-700 border-0 lg:col-span-1">
            <CardContent className="p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm opacity-90">Active Users</p>
                  <p className="text-3xl font-bold">1,234</p>
                </div>
                <Smartphone className="w-8 h-8 opacity-80" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-purple-600 to-purple-700 border-0 lg:col-span-1">
            <CardContent className="p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm opacity-90">Open Rate</p>
                  <p className="text-3xl font-bold">68%</p>
                </div>
                <Users className="w-8 h-8 opacity-80" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="flex items-center text-white">
                <Send className="w-5 h-5 mr-2" />
                Send New Notification
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title" className="text-gray-300">Title</Label>
                <Input id="title" placeholder="Notification title" className="bg-gray-700 border-gray-600 text-gray-200" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="message" className="text-gray-300">Message</Label>
                <Textarea id="message" placeholder="Notification message" className="bg-gray-700 border-gray-600 text-gray-200" rows={4} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="target" className="text-gray-300">Target Audience</Label>
                <Select>
                  <SelectTrigger className="bg-gray-700 border-gray-600 text-gray-200">
                    <SelectValue placeholder="Select audience" />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-800 border-gray-700">
                    <SelectItem value="all">All Players</SelectItem>
                    <SelectItem value="new_players">New Players</SelectItem>
                    <SelectItem value="verified_players">Verified Players</SelectItem>
                    <SelectItem value="vip_players">VIP Players</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button className="w-full bg-green-600 hover:bg-green-700 text-white">
                <Send className="w-4 h-4 mr-2" />
                Send Notification
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="flex items-center text-white">
                <Bell className="w-5 h-5 mr-2" />
                Recent Notifications
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {mockNotifications.map((notification) => (
                  <div key={notification.id} className="bg-gray-700 p-4 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-white">{notification.title}</h4>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        notification.status === 'sent' ? 'bg-green-600 text-white' : 'bg-yellow-600 text-gray-900'
                      }`}>
                        {notification.status}
                      </span>
                    </div>
                    <p className="text-sm text-gray-400 mb-2">{notification.message}</p>
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span>Target: {notification.target.replace('_', ' ')}</span>
                      <span>{new Date(notification.sent_at).toLocaleString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}

