"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Table, Users, FileCheck, Activity, UserPlus, Plus, Trophy, Shuffle, BarChart3, Bell, Settings, Eye, Edit, X, XCircle, Trash2, Play, CreditCard, DollarSign, Clock, CheckCircle } from "lucide-react"

// Mock data for UI display
const mockStats = {
  activeTables: 12,
  onlinePlayers: 45,
  pendingKyc: 8,
  dailyRevenue: 125000
}

const mockTables = [
  { id: '1', name: 'Table 1', game_type: 'Texas Hold\'em', small_blind: 25, big_blind: 50, current_players: 6, max_players: 9, status: 'active', dealer: 'John Doe' },
  { id: '2', name: 'Table 2', game_type: 'Pot Limit Omaha', small_blind: 50, big_blind: 100, current_players: 4, max_players: 9, status: 'active', dealer: 'Jane Smith' },
  { id: '3', name: 'Table 3', game_type: 'Texas Hold\'em', small_blind: 100, big_blind: 200, current_players: 2, max_players: 9, status: 'waiting', dealer: null },
]

const mockStaff = [
  { id: '1', full_name: 'Super Admin', email: 'super@pokerroom.com', role: 'super_admin', is_active: true, last_login_at: new Date().toISOString() },
  { id: '2', full_name: 'Admin User', email: 'admin@pokerroom.com', role: 'admin', is_active: true, last_login_at: new Date(Date.now() - 3600000).toISOString() },
  { id: '3', full_name: 'Manager User', email: 'manager@pokerroom.com', role: 'manager', is_active: true, last_login_at: new Date(Date.now() - 7200000).toISOString() },
]

const mockKycRequests = [
  { id: '1', full_name: 'John Player', email: 'john@example.com', created_at: new Date().toISOString() },
  { id: '2', full_name: 'Jane Player', email: 'jane@example.com', created_at: new Date(Date.now() - 3600000).toISOString() },
  { id: '3', full_name: 'Bob Player', email: 'bob@example.com', created_at: new Date(Date.now() - 7200000).toISOString() },
]

const mockCreditRequests = [
  { id: '1', players: { full_name: 'John Player' }, amount: 50000, description: 'Credit request', created_at: new Date().toISOString() },
  { id: '2', players: { full_name: 'Jane Player' }, amount: 30000, description: 'Credit request', created_at: new Date(Date.now() - 1800000).toISOString() },
]

export default function SuperAdminDashboard() {
  return (
    <div className="w-full max-w-none overflow-x-hidden min-h-screen">
      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-yellow-400">Super Admin Dashboard</h1>
            <p className="text-gray-400 text-sm mt-1">Manage staff, tables, and system operations</p>
          </div>
          <div className="flex items-center space-x-4">
            <button className="relative p-2 text-gray-400 hover:text-gray-200 transition-colors">
              <Bell className="w-5 h-5" />
              <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                {mockKycRequests.length + mockCreditRequests.length}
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
          <div className="bg-gradient-to-br from-yellow-600 to-yellow-700 rounded-xl p-6 text-white shadow-lg">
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
                <p className="text-3xl font-bold">₹{mockStats.dailyRevenue.toFixed(2)}</p>
                <p className="text-xs opacity-75 mt-1">Today's earnings</p>
              </div>
              <div className="bg-white/20 p-3 rounded-full">
                <Activity className="w-8 h-8" />
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-gradient-to-r from-gray-800 to-gray-900 border border-gray-700 rounded-xl p-6 shadow-lg">
          <h3 className="text-lg font-semibold mb-4 flex items-center text-white">
            <Activity className="w-5 h-5 mr-2 text-yellow-400" />
            Quick Actions
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            <Button className="bg-yellow-600 hover:bg-yellow-700 text-gray-900 p-3 h-auto flex flex-col items-center justify-center space-y-1">
              <UserPlus className="w-5 h-5" />
              <span className="text-xs">Add Staff</span>
            </Button>
            <Button className="bg-orange-600 hover:bg-orange-700 text-white p-3 h-auto flex flex-col items-center justify-center space-y-1">
              <Users className="w-5 h-5" />
              <span className="text-xs">Add Dealer</span>
            </Button>
            <Button className="bg-blue-600 hover:bg-blue-700 text-white p-3 h-auto flex flex-col items-center justify-center space-y-1">
              <Plus className="w-5 h-5" />
              <span className="text-xs">New Table</span>
            </Button>
            <Button className="bg-indigo-600 hover:bg-indigo-700 text-white p-3 h-auto flex flex-col items-center justify-center space-y-1">
              <Trophy className="w-5 h-5" />
              <span className="text-xs">Tournament</span>
            </Button>
            <Button className="bg-green-600 hover:bg-green-700 text-white p-3 h-auto flex flex-col items-center justify-center space-y-1">
              <Shuffle className="w-5 h-5" />
              <span className="text-xs">Assign Dealer</span>
            </Button>
            <Button className="bg-purple-600 hover:bg-purple-700 text-white p-3 h-auto flex flex-col items-center justify-center space-y-1">
              <CreditCard className="w-5 h-5" />
              <span className="text-xs">Credit</span>
            </Button>
            <Button className="bg-teal-600 hover:bg-teal-700 text-white p-3 h-auto flex flex-col items-center justify-center space-y-1">
              <BarChart3 className="w-5 h-5" />
              <span className="text-xs">Reports</span>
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
              <Button className="bg-yellow-600 hover:bg-yellow-700 text-gray-900">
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
                          <button className="text-yellow-400 hover:text-yellow-300 p-1 rounded">
                            <Edit className="w-4 h-4" />
                          </button>
                          {table.status === 'waiting' && (
                            <button className="text-green-400 hover:text-green-300 p-1 rounded">
                              <Play className="w-4 h-4" />
                            </button>
                          )}
                          {table.status === 'active' && (
                            <button className="text-orange-400 hover:text-orange-300 p-1 rounded">
                              <XCircle className="w-4 h-4" />
                            </button>
                          )}
                          <button className="text-red-400 hover:text-red-300 p-1 rounded">
                            <Trash2 className="w-4 h-4" />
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

        {/* Pending Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Credit Approvals */}
          <Card className="bg-gray-800 border-gray-700">
            <div className="p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center text-white">
                <DollarSign className="w-5 h-5 mr-2" />
                Credit Approvals
                <span className="ml-auto bg-yellow-600 text-gray-900 text-xs px-2 py-1 rounded-full">
                  {mockCreditRequests.length}
                </span>
              </h3>
              <div className="space-y-3">
                {mockCreditRequests.map((request) => (
                  <div key={request.id} className="bg-gray-700 p-4 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium">{request.players.full_name}</h4>
                      <span className="text-yellow-400 font-semibold">₹{request.amount}</span>
                    </div>
                    <p className="text-sm text-gray-400 mb-3">
                      {request.description} • {new Date(request.created_at).toLocaleString()}
                    </p>
                    <div className="flex space-x-2">
                      <Button size="sm" className="bg-green-600 hover:bg-green-700 text-white">
                        <CheckCircle className="w-3 h-3 mr-1" />
                        Approve
                      </Button>
                      <Button size="sm" variant="destructive">
                        <XCircle className="w-3 h-3 mr-1" />
                        Reject
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Card>

          {/* KYC Review */}
          <Card className="bg-gray-800 border-gray-700">
            <div className="p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center text-white">
                <FileCheck className="w-5 h-5 mr-2" />
                KYC Review
                <span className="ml-auto bg-red-600 text-white text-xs px-2 py-1 rounded-full">
                  {mockKycRequests.length}
                </span>
              </h3>
              <div className="space-y-3">
                {mockKycRequests.map((request) => (
                  <div key={request.id} className="bg-gray-700 p-4 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium">{request.full_name}</h4>
                      <span className="text-red-400 text-sm">Pending</span>
                    </div>
                    <div className="text-sm text-gray-400 mb-3">
                      <p>{request.email}</p>
                      <p>Created • {new Date(request.created_at).toLocaleString()}</p>
                    </div>
                    <div className="flex space-x-2">
                      <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white">
                        View Profile
                      </Button>
                      <Button size="sm" className="bg-green-600 hover:bg-green-700 text-white">
                        Approve
                      </Button>
                      <Button size="sm" variant="destructive">
                        Reject
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </div>

        {/* Staff Management Section */}
        <Card className="bg-gray-800 border-gray-700">
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold flex items-center text-white">
                <Users className="w-5 h-5 mr-2" />
                Staff Management
              </h3>
              <Button className="bg-yellow-600 hover:bg-yellow-700 text-gray-900">
                <UserPlus className="w-4 h-4 mr-2" />
                Add Staff Member
              </Button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-700">
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Name</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Email</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Role</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Status</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Last Login</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {mockStaff.map((staff, index) => (
                    <tr key={staff.id} className={index % 2 === 0 ? "bg-gray-900" : "bg-gray-800"}>
                      <td className="py-3 px-4 text-sm font-medium">{staff.full_name}</td>
                      <td className="py-3 px-4 text-sm">{staff.email}</td>
                      <td className="py-3 px-4 text-sm">
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          staff.role === 'super_admin' 
                            ? 'bg-yellow-600 text-gray-900' 
                            : staff.role === 'admin'
                            ? 'bg-blue-600 text-white'
                            : staff.role === 'manager'
                            ? 'bg-green-600 text-white'
                            : 'bg-purple-600 text-white'
                        }`}>
                          {staff.role.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm">
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          staff.is_active ? 'bg-green-600 text-white' : 'bg-red-600 text-white'
                        }`}>
                          {staff.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-400">
                        {staff.last_login_at ? new Date(staff.last_login_at).toLocaleString() : 'Never'}
                      </td>
                      <td className="py-3 px-4 text-sm">
                        <button className="text-yellow-400 hover:text-yellow-300 mr-2">
                          <Edit className="w-4 h-4" />
                        </button>
                        <button className="text-red-400 hover:text-red-300">
                          <X className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Card>
      </main>
    </div>
  )
}

