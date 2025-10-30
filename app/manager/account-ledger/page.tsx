"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table as TableComponent, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Clock, Users, DollarSign, Phone, Timer, Download } from "lucide-react"

const mockSessions = [
  { 
    id: '1', 
    player_name: 'John Player', 
    player_email: 'john@example.com', 
    table_name: 'Table 1',
    buy_in_amount: 10000, 
    buy_out_amount: 12500,
    session_start_time: '2024-01-20 10:00',
    session_end_time: '2024-01-20 14:30',
    status: 'completed',
    duration: '4h 30m'
  },
  { 
    id: '2', 
    player_name: 'Jane Player', 
    player_email: 'jane@example.com', 
    table_name: 'Table 2',
    buy_in_amount: 5000, 
    buy_out_amount: null,
    session_start_time: '2024-01-20 12:00',
    session_end_time: null,
    status: 'active',
    duration: '2h 15m'
  },
]

export default function AccountLedgerPage() {
  return (
    <div className="w-full max-w-none overflow-x-hidden min-h-screen">
      <header className="bg-gray-800 border-b border-gray-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-green-400">Account Ledger</h1>
            <p className="text-gray-400 text-sm mt-1">Manage player sessions and account activities</p>
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="outline" className="bg-gray-700 border-gray-600 text-gray-200 hover:bg-gray-600">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </div>
        </div>
      </header>

      <main className="p-6 space-y-6">
        {/* Filters */}
        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="p-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <label className="text-sm text-gray-400 mb-2 block">Select Table</label>
                <Select>
                  <SelectTrigger className="bg-gray-700 border-gray-600 text-gray-200">
                    <SelectValue placeholder="All Tables" />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-800 border-gray-700">
                    <SelectItem value="all">All Tables</SelectItem>
                    <SelectItem value="1">Table 1</SelectItem>
                    <SelectItem value="2">Table 2</SelectItem>
                    <SelectItem value="3">Table 3</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex-1">
                <label className="text-sm text-gray-400 mb-2 block">Date Range</label>
                <Select>
                  <SelectTrigger className="bg-gray-700 border-gray-600 text-gray-200">
                    <SelectValue placeholder="Today" />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-800 border-gray-700">
                    <SelectItem value="today">Today</SelectItem>
                    <SelectItem value="week">This Week</SelectItem>
                    <SelectItem value="month">This Month</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="bg-gradient-to-br from-green-600 to-green-700 border-0">
            <CardContent className="p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm opacity-90">Total Sessions</p>
                  <p className="text-3xl font-bold">{mockSessions.length}</p>
                </div>
                <Users className="w-8 h-8 opacity-80" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-blue-600 to-blue-700 border-0">
            <CardContent className="p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm opacity-90">Active Sessions</p>
                  <p className="text-3xl font-bold">{mockSessions.filter(s => s.status === 'active').length}</p>
                </div>
                <Clock className="w-8 h-8 opacity-80" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-purple-600 to-purple-700 border-0">
            <CardContent className="p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm opacity-90">Total Buy-Ins</p>
                  <p className="text-3xl font-bold">₹{mockSessions.reduce((sum, s) => sum + s.buy_in_amount, 0).toLocaleString()}</p>
                </div>
                <DollarSign className="w-8 h-8 opacity-80" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-orange-600 to-orange-700 border-0">
            <CardContent className="p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm opacity-90">Outstanding</p>
                  <p className="text-3xl font-bold">₹{mockSessions.filter(s => s.status === 'active').reduce((sum, s) => sum + s.buy_in_amount, 0).toLocaleString()}</p>
                </div>
                <Timer className="w-8 h-8 opacity-80" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sessions Table */}
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="flex items-center text-white">
              <Clock className="w-5 h-5 mr-2" />
              Player Sessions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <TableComponent>
              <TableHeader>
                <TableRow className="border-gray-700">
                  <TableHead className="text-gray-400">Player</TableHead>
                  <TableHead className="text-gray-400">Table</TableHead>
                  <TableHead className="text-gray-400">Buy-In</TableHead>
                  <TableHead className="text-gray-400">Buy-Out</TableHead>
                  <TableHead className="text-gray-400">Start Time</TableHead>
                  <TableHead className="text-gray-400">End Time</TableHead>
                  <TableHead className="text-gray-400">Duration</TableHead>
                  <TableHead className="text-gray-400">Status</TableHead>
                  <TableHead className="text-gray-400">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockSessions.map((session) => (
                  <TableRow key={session.id} className="border-gray-700">
                    <TableCell>
                      <div>
                        <p className="font-medium">{session.player_name}</p>
                        <p className="text-xs text-gray-400">{session.player_email}</p>
                      </div>
                    </TableCell>
                    <TableCell>{session.table_name}</TableCell>
                    <TableCell className="text-green-400">₹{session.buy_in_amount.toLocaleString()}</TableCell>
                    <TableCell className={session.buy_out_amount ? 'text-blue-400' : 'text-gray-500'}>
                      {session.buy_out_amount ? `₹${session.buy_out_amount.toLocaleString()}` : 'Pending'}
                    </TableCell>
                    <TableCell className="text-gray-400">{session.session_start_time}</TableCell>
                    <TableCell className="text-gray-400">{session.session_end_time || 'Active'}</TableCell>
                    <TableCell className="text-gray-400">{session.duration}</TableCell>
                    <TableCell>
                      <Badge className={session.status === 'active' ? 'bg-green-600' : 'bg-blue-600'}>
                        {session.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {session.status === 'active' && (
                        <div className="flex items-center space-x-2">
                          <Button size="sm" className="bg-yellow-600 hover:bg-yellow-700 text-white">
                            <Phone className="w-3 h-3 mr-1" />
                            Call Time
                          </Button>
                          <Button size="sm" className="bg-green-600 hover:bg-green-700 text-white">
                            Cash Out
                          </Button>
                        </div>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </TableComponent>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}

