"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Table as TableComponent, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Users, Clock, CheckCircle, XCircle, Play } from "lucide-react"

const mockWaitlist = [
  { id: 1, player_name: 'John Player', table_name: 'Table 1', game_type: 'Texas Hold\'em', position: 1, status: 'waiting', requested_at: '2024-01-20 10:00', wait_time: '5 min' },
  { id: 2, player_name: 'Jane Player', table_name: 'Table 2', game_type: 'Pot Limit Omaha', position: 2, status: 'waiting', requested_at: '2024-01-20 10:05', wait_time: '3 min' },
  { id: 3, player_name: 'Bob Player', table_name: 'Table 1', game_type: 'Texas Hold\'em', position: 3, status: 'seated', requested_at: '2024-01-20 09:50', seated_at: '2024-01-20 10:00' },
]

export default function WaitlistPage() {
  return (
    <div className="w-full max-w-none overflow-x-hidden min-h-screen">
      <header className="bg-gray-800 border-b border-gray-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-yellow-400">Waitlist Management</h1>
            <p className="text-gray-400 text-sm mt-1">Manage player waitlist and seat assignments</p>
          </div>
        </div>
      </header>

      <main className="p-6">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <Card className="bg-gradient-to-br from-blue-600 to-blue-700 border-0">
            <CardContent className="p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm opacity-90">Total Waiting</p>
                  <p className="text-3xl font-bold">{mockWaitlist.filter(w => w.status === 'waiting').length}</p>
                </div>
                <Clock className="w-8 h-8 opacity-80" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-green-600 to-green-700 border-0">
            <CardContent className="p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm opacity-90">Seated</p>
                  <p className="text-3xl font-bold">{mockWaitlist.filter(w => w.status === 'seated').length}</p>
                </div>
                <CheckCircle className="w-8 h-8 opacity-80" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-yellow-600 to-yellow-700 border-0">
            <CardContent className="p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm opacity-90">Avg Wait Time</p>
                  <p className="text-3xl font-bold">5m</p>
                </div>
                <Clock className="w-8 h-8 opacity-80" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Waitlist Table */}
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="flex items-center text-white">
              <Users className="w-5 h-5 mr-2" />
              Current Waitlist
            </CardTitle>
          </CardHeader>
          <CardContent>
            <TableComponent>
              <TableHeader>
                <TableRow className="border-gray-700">
                  <TableHead className="text-gray-400">Position</TableHead>
                  <TableHead className="text-gray-400">Player</TableHead>
                  <TableHead className="text-gray-400">Table</TableHead>
                  <TableHead className="text-gray-400">Game Type</TableHead>
                  <TableHead className="text-gray-400">Status</TableHead>
                  <TableHead className="text-gray-400">Wait Time</TableHead>
                  <TableHead className="text-gray-400">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockWaitlist.map((entry) => (
                  <TableRow key={entry.id} className="border-gray-700">
                    <TableCell className="font-medium">#{entry.position}</TableCell>
                    <TableCell>{entry.player_name}</TableCell>
                    <TableCell>{entry.table_name}</TableCell>
                    <TableCell>{entry.game_type}</TableCell>
                    <TableCell>
                      <Badge
                        className={
                          entry.status === 'seated'
                            ? 'bg-green-600'
                            : entry.status === 'waiting'
                            ? 'bg-yellow-600'
                            : 'bg-red-600'
                        }
                      >
                        {entry.status}
                      </Badge>
                    </TableCell>
                    <TableCell>{entry.wait_time || 'N/A'}</TableCell>
                    <TableCell>
                      {entry.status === 'waiting' && (
                        <div className="flex items-center space-x-2">
                          <Button size="sm" className="bg-green-600 hover:bg-green-700 text-white">
                            <Play className="w-3 h-3 mr-1" />
                            Seat
                          </Button>
                          <Button size="sm" variant="destructive">
                            <XCircle className="w-3 h-3 mr-1" />
                            Remove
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

