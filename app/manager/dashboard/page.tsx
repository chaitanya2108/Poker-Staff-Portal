"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Table, Users, Activity, UserPlus, Plus, Trophy, Shuffle, Bell, Settings, Eye, Edit, Play, Clock, CheckCircle, XCircle } from "lucide-react"

// Mock data for UI display
const mockStats = {
  activeTables: 8,
  onlinePlayers: 32,
  pendingSeatRequests: 4,
  totalSeats: 72
}

const mockTables = [
  { id: '1', name: 'Table 1', game_type: 'Texas Hold\'em', small_blind: 25, big_blind: 50, current_players: 6, max_players: 9, status: 'active', dealer: 'John Doe' },
  { id: '2', name: 'Table 2', game_type: 'Pot Limit Omaha', small_blind: 50, big_blind: 100, current_players: 3, max_players: 9, status: 'active', dealer: 'Jane Smith' },
]

const mockSeatRequests = [
  { id: '1', player_name: 'Player A', table_name: 'Table 1', game_type: 'Texas Hold\'em', buy_in_amount: 5000, requested_at: new Date().toISOString() },
  { id: '2', player_name: 'Player B', table_name: 'Table 2', game_type: 'Pot Limit Omaha', buy_in_amount: 10000, requested_at: new Date(Date.now() - 1800000).toISOString() },
]

export default function ManagerDashboard() {
  return (
    <div className="w-full max-w-none overflow-x-hidden min-h-screen">
      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-green-400">Manager Dashboard</h1>
            <p className="text-gray-400 text-sm mt-1">Oversee table operations and player management</p>
          </div>
          <div className="flex items-center space-x-4">
            <button className="relative p-2 text-gray-400 hover:text-gray-200 transition-colors">
              <Bell className="w-5 h-5" />
              <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                {mockSeatRequests.length}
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
          <div className="bg-gradient-to-br from-green-600 to-green-700 rounded-xl p-6 text-white shadow-lg">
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

          <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl p-6 text-white shadow-lg">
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

          <div className="bg-gradient-to-br from-yellow-600 to-yellow-700 rounded-xl p-6 text-white shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-90">Seat Requests</p>
                <p className="text-3xl font-bold">{mockStats.pendingSeatRequests}</p>
                <p className="text-xs opacity-75 mt-1">Pending approval</p>
              </div>
              <div className="bg-white/20 p-3 rounded-full">
                <Clock className="w-8 h-8" />
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-600 to-purple-700 rounded-xl p-6 text-white shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-90">Total Seats</p>
                <p className="text-3xl font-bold">{mockStats.totalSeats}</p>
                <p className="text-xs opacity-75 mt-1">Available capacity</p>
              </div>
              <div className="bg-white/20 p-3 rounded-full">
                <Users className="w-8 h-8" />
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-gradient-to-r from-gray-800 to-gray-900 border border-gray-700 rounded-xl p-6 shadow-lg">
          <h3 className="text-lg font-semibold mb-4 flex items-center text-white">
            <Activity className="w-5 h-5 mr-2 text-green-400" />
            Quick Actions
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            <Button className="bg-green-600 hover:bg-green-700 text-white p-3 h-auto flex flex-col items-center justify-center space-y-1">
              <Shuffle className="w-5 h-5" />
              <span className="text-xs">Assign Dealer</span>
            </Button>
            <Button className="bg-blue-600 hover:bg-blue-700 text-white p-3 h-auto flex flex-col items-center justify-center space-y-1">
              <Plus className="w-5 h-5" />
              <span className="text-xs">Add Table</span>
            </Button>
            <Button className="bg-indigo-600 hover:bg-indigo-700 text-white p-3 h-auto flex flex-col items-center justify-center space-y-1">
              <Trophy className="w-5 h-5" />
              <span className="text-xs">Tournament</span>
            </Button>
            <Button className="bg-purple-600 hover:bg-purple-700 text-white p-3 h-auto flex flex-col items-center justify-center space-y-1">
              <Bell className="w-5 h-5" />
              <span className="text-xs">Notifications</span>
            </Button>
            <Button className="bg-orange-600 hover:bg-orange-700 text-white p-3 h-auto flex flex-col items-center justify-center space-y-1">
              <Table className="w-5 h-5" />
              <span className="text-xs">Table Ledger</span>
            </Button>
          </div>
        </div>

        {/* Active Tables Overview */}
        <Card className="bg-gray-800 border-gray-700">
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold flex items-center text-white">
                <Table className="w-5 h-5 mr-2" />
                Active Tables
              </h3>
              <Button className="bg-green-600 hover:bg-green-700 text-white">
                <Plus className="w-4 h-4 mr-2" />
                Add Table
              </Button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-700">
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Table</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Game</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Stakes</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Players</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Dealer</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Status</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {mockTables.map((table, index) => (
                    <tr key={table.id} className={index % 2 === 0 ? "bg-gray-900" : "bg-gray-800"}>
                      <td className="py-3 px-4 text-sm font-medium">{table.name}</td>
                      <td className="py-3 px-4 text-sm">{table.game_type}</td>
                      <td className="py-3 px-4 text-sm">₹{table.small_blind}/₹{table.big_blind}</td>
                      <td className="py-3 px-4 text-sm">
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          table.current_players >= table.max_players - 1 
                            ? 'bg-green-600 text-white' 
                            : table.current_players >= table.max_players / 2
                            ? 'bg-yellow-600 text-gray-900'
                            : 'bg-red-600 text-white'
                        }`}>
                          {table.current_players}/{table.max_players}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm">{table.dealer || 'Unassigned'}</td>
                      <td className="py-3 px-4 text-sm">
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          table.status === 'active' 
                            ? 'bg-green-600 text-white' 
                            : table.status === 'waiting'
                            ? 'bg-yellow-600 text-gray-900'
                            : 'bg-red-600 text-white'
                        }`}>
                          {table.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm">
                        <div className="flex items-center space-x-1">
                          <button className="text-blue-400 hover:text-blue-300 p-1 rounded">
                            <Eye className="w-4 h-4" />
                          </button>
                          <button className="text-green-400 hover:text-green-300 p-1 rounded">
                            <Edit className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Card>

        {/* Pending Seat Requests */}
        <Card className="bg-gray-800 border-gray-700">
          <div className="p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center text-white">
              <Clock className="w-5 h-5 mr-2" />
              Pending Seat Requests
              <span className="ml-auto bg-yellow-600 text-gray-900 text-xs px-2 py-1 rounded-full">
                {mockSeatRequests.length}
              </span>
            </h3>
            <div className="space-y-3">
              {mockSeatRequests.map((request) => (
                <div key={request.id} className="bg-gray-700 p-4 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium">{request.player_name}</h4>
                    <span className="text-yellow-400 font-semibold">₹{request.buy_in_amount}</span>
                  </div>
                  <div className="text-sm text-gray-400 mb-3">
                    <p>Table: {request.table_name} • {request.game_type}</p>
                    <p>Requested • {new Date(request.requested_at).toLocaleString()}</p>
                  </div>
                  <div className="flex space-x-2">
                    <Button size="sm" className="bg-green-600 hover:bg-green-700 text-white">
                      <CheckCircle className="w-3 h-3 mr-1" />
                      Approve
                    </Button>
                    <Button size="sm" variant="destructive">
                      <XCircle className="w-3 h-3 mr-1" />
                      Decline
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </main>
    </div>
  )
}

