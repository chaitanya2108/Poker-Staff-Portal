"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table as TableComponent, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Users, Clock, CheckCircle } from "lucide-react"

const mockWaitlist = [
  { id: 1, player_name: 'John Player', table_name: 'Table 1', game_type: 'Texas Hold\'em', position: 1, status: 'waiting', requested_at: '2024-01-20 10:00', wait_time: '5 min' },
  { id: 2, player_name: 'Jane Player', table_name: 'Table 2', game_type: 'Pot Limit Omaha', position: 2, status: 'waiting', requested_at: '2024-01-20 10:05', wait_time: '3 min' },
]

export default function WaitlistPage() {
  return (
    <div className="w-full max-w-none overflow-x-hidden min-h-screen">
      <header className="bg-gray-800 border-b border-gray-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-purple-400">Waitlist</h1>
            <p className="text-gray-400 text-sm mt-1">View player waitlist</p>
          </div>
        </div>
      </header>

      <main className="p-6">
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="flex items-center text-white">
              <Users className="w-5 h-5 mr-2" />
              Active Waitlist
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
                  <TableHead className="text-gray-400">Wait Time</TableHead>
                  <TableHead className="text-gray-400">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockWaitlist.map((item) => (
                  <TableRow key={item.id} className="border-gray-700">
                    <TableCell>{item.position}</TableCell>
                    <TableCell className="font-medium">{item.player_name}</TableCell>
                    <TableCell>{item.table_name}</TableCell>
                    <TableCell>{item.game_type}</TableCell>
                    <TableCell className="text-gray-400">{item.wait_time}</TableCell>
                    <TableCell>
                      <Badge className={item.status === 'waiting' ? 'bg-yellow-600' : 'bg-green-600'}>
                        {item.status}
                      </Badge>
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

