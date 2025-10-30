"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Table as TableComponent, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Table, Plus, Eye, Edit, Play, XCircle, Trash2 } from "lucide-react"

const mockTables = [
  { id: '1', name: 'Table 1', game_type: 'Texas Hold\'em', small_blind: 25, big_blind: 50, current_players: 6, max_players: 9, status: 'active', dealer: 'John Doe' },
  { id: '2', name: 'Table 2', game_type: 'Pot Limit Omaha', small_blind: 50, big_blind: 100, current_players: 4, max_players: 9, status: 'active', dealer: 'Jane Smith' },
  { id: '3', name: 'Table 3', game_type: 'Texas Hold\'em', small_blind: 100, big_blind: 200, current_players: 2, max_players: 9, status: 'waiting', dealer: null },
  { id: '4', name: 'Table 4', game_type: 'NL Texas Hold\'em', small_blind: 500, big_blind: 1000, current_players: 8, max_players: 9, status: 'active', dealer: 'Bob Johnson' },
]

export default function TablesPage() {
  return (
    <div className="w-full max-w-none overflow-x-hidden min-h-screen">
      <header className="bg-gray-800 border-b border-gray-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-yellow-400">Tables Management</h1>
            <p className="text-gray-400 text-sm mt-1">Manage poker tables and configurations</p>
          </div>
          <Button className="bg-yellow-600 hover:bg-yellow-700 text-gray-900">
            <Plus className="w-4 h-4 mr-2" />
            Add Table
          </Button>
        </div>
      </header>

      <main className="p-6">
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="flex items-center text-white">
              <Table className="w-5 h-5 mr-2" />
              Poker Tables
            </CardTitle>
          </CardHeader>
          <CardContent>
            <TableComponent>
              <TableHeader>
                <TableRow className="border-gray-700">
                  <TableHead className="text-gray-400">Table</TableHead>
                  <TableHead className="text-gray-400">Game</TableHead>
                  <TableHead className="text-gray-400">Stakes</TableHead>
                  <TableHead className="text-gray-400">Players</TableHead>
                  <TableHead className="text-gray-400">Dealer</TableHead>
                  <TableHead className="text-gray-400">Status</TableHead>
                  <TableHead className="text-gray-400">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockTables.map((table) => (
                  <TableRow key={table.id} className="border-gray-700">
                    <TableCell className="font-medium">{table.name}</TableCell>
                    <TableCell>{table.game_type}</TableCell>
                    <TableCell>₹{table.small_blind}/₹{table.big_blind}</TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        table.current_players >= table.max_players - 1 
                          ? 'bg-green-600 text-white' 
                          : table.current_players >= table.max_players / 2
                          ? 'bg-yellow-600 text-gray-900'
                          : 'bg-red-600 text-white'
                      }`}>
                        {table.current_players}/{table.max_players}
                      </span>
                    </TableCell>
                    <TableCell>{table.dealer || 'Unassigned'}</TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        table.status === 'active' 
                          ? 'bg-green-600 text-white' 
                          : table.status === 'waiting'
                          ? 'bg-yellow-600 text-gray-900'
                          : 'bg-red-600 text-white'
                      }`}>
                        {table.status}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-1">
                        <Button variant="ghost" size="icon" className="text-blue-400 hover:text-blue-300">
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="text-yellow-400 hover:text-yellow-300">
                          <Edit className="w-4 h-4" />
                        </Button>
                        {table.status === 'waiting' && (
                          <Button variant="ghost" size="icon" className="text-green-400 hover:text-green-300">
                            <Play className="w-4 h-4" />
                          </Button>
                        )}
                        {table.status === 'active' && (
                          <Button variant="ghost" size="icon" className="text-orange-400 hover:text-orange-300">
                            <XCircle className="w-4 h-4" />
                          </Button>
                        )}
                        <Button variant="ghost" size="icon" className="text-red-400 hover:text-red-300">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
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

