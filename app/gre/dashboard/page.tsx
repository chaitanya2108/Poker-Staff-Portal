"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Table, Users, FileCheck, Activity, TrendingUp, Plus, UserPlus, Bell, Settings } from "lucide-react"

// Mock data for UI display
const mockStats = {
  activeTables: 8,
  onlinePlayers: 42,
  pendingKyc: 5,
  dailyRevenue: 125000
}

const mockKycRequests = [
  { id: 1, full_name: 'John Player', email: 'john@example.com', status: 'pending', created_at: '2024-01-20 10:00' },
  { id: 2, full_name: 'Jane Player', email: 'jane@example.com', status: 'pending', created_at: '2024-01-20 09:30' },
  { id: 3, full_name: 'Bob Player', email: 'bob@example.com', status: 'pending', created_at: '2024-01-20 08:15' },
]

export default function GREDashboard() {
  return (
    <div className="w-full max-w-none overflow-x-hidden min-h-screen">
      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-indigo-400">Guest Relations Executive Dashboard</h1>
            <p className="text-gray-400 text-sm mt-1">Monitor tables, players, and KYC reviews</p>
          </div>
          <div className="flex items-center space-x-4">
            <button className="relative p-2 text-gray-400 hover:text-gray-200 transition-colors">
              <Bell className="w-5 h-5" />
              <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                {mockStats.pendingKyc}
              </span>
            </button>
            <button className="flex items-center space-x-2 text-gray-400 hover:text-gray-200">
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="p-6 space-y-6">
        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-gradient-to-br from-orange-600 to-orange-700 rounded-xl p-6 text-white shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-90">Active Tables</p>
                <p className="text-3xl font-bold">{mockStats.activeTables}</p>
                <p className="text-xs opacity-75 mt-1">Tables running</p>
              </div>
              <div className="bg-white/20 p-3 rounded-full">
                <Table className="w-8 h-8" />
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-600 to-green-700 rounded-xl p-6 text-white shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-90">Online Players</p>
                <p className="text-3xl font-bold">{mockStats.onlinePlayers}</p>
                <p className="text-xs opacity-75 mt-1">Currently active</p>
              </div>
              <div className="bg-white/20 p-3 rounded-full">
                <Users className="w-8 h-8" />
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-red-600 to-red-700 rounded-xl p-6 text-white shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-90">Pending KYC</p>
                <p className="text-3xl font-bold">{mockStats.pendingKyc}</p>
                <p className="text-xs opacity-75 mt-1">Awaiting review</p>
              </div>
              <div className="bg-white/20 p-3 rounded-full">
                <FileCheck className="w-8 h-8" />
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl p-6 text-white shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-90">Daily Revenue</p>
                <p className="text-3xl font-bold">₹{mockStats.dailyRevenue.toLocaleString()}</p>
                <p className="text-xs opacity-75 mt-1">Today's earnings</p>
              </div>
              <div className="bg-white/20 p-3 rounded-full">
                <TrendingUp className="w-8 h-8" />
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <Card className="bg-gray-800 border-gray-700">
          <div className="p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center text-white">
              <Activity className="w-5 h-5 mr-2 text-indigo-400" />
              Quick Actions
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              <Button className="bg-indigo-600 hover:bg-indigo-700 text-white p-3 h-auto flex flex-col items-center justify-center space-y-1">
                <UserPlus className="w-5 h-5" />
                <span className="text-xs">Create Player</span>
              </Button>
              <Button className="bg-blue-600 hover:bg-blue-700 text-white p-3 h-auto flex flex-col items-center justify-center space-y-1">
                <Activity className="w-5 h-5" />
                <span className="text-xs">Refresh Data</span>
              </Button>
              <Button className="bg-green-600 hover:bg-green-700 text-white p-3 h-auto flex flex-col items-center justify-center space-y-1">
                <FileCheck className="w-5 h-5" />
                <span className="text-xs">Review KYC</span>
              </Button>
              <Button className="bg-purple-600 hover:bg-purple-700 text-white p-3 h-auto flex flex-col items-center justify-center space-y-1">
                <Users className="w-5 h-5" />
                <span className="text-xs">View Players</span>
              </Button>
            </div>
          </div>
        </Card>

        {/* Recent KYC Requests */}
        <Card className="bg-gray-800 border-gray-700">
          <div className="p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center text-white">
              <FileCheck className="w-5 h-5 mr-2" />
              Recent KYC Requests
            </h3>
            {mockKycRequests.length > 0 ? (
              <div className="space-y-3">
                {mockKycRequests.map((request) => (
                  <div key={request.id} className="bg-gray-700 p-4 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center">
                          <Users className="w-5 h-5 text-gray-900" />
                        </div>
                        <div>
                          <p className="font-medium text-white">{request.full_name}</p>
                          <p className="text-sm text-gray-400">{request.email}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="px-3 py-1 bg-yellow-600 text-yellow-100 rounded-full text-sm">
                          Pending
                        </span>
                        <Button variant="ghost" size="sm" className="bg-indigo-600 hover:bg-indigo-700 text-white">
                          Review
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <FileCheck className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400">No pending KYC requests</p>
              </div>
            )}
          </div>
        </Card>

        {/* System Status */}
        <Card className="bg-gray-800 border-gray-700">
          <div className="p-6">
            <h3 className="text-lg font-semibold mb-4 text-white">System Status</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center">
                <div className="w-3 h-3 bg-green-500 rounded-full mx-auto mb-2"></div>
                <p className="text-sm text-gray-400">Database</p>
                <p className="text-white font-medium">Operational</p>
              </div>
              <div className="text-center">
                <div className="w-3 h-3 bg-green-500 rounded-full mx-auto mb-2"></div>
                <p className="text-sm text-gray-400">Player Portal</p>
                <p className="text-white font-medium">Connected</p>
              </div>
              <div className="text-center">
                <div className="w-3 h-3 bg-green-500 rounded-full mx-auto mb-2"></div>
                <p className="text-sm text-gray-400">KYC System</p>
                <p className="text-white font-medium">Active</p>
              </div>
            </div>
          </div>
        </Card>
      </main>
    </div>
  )
}

