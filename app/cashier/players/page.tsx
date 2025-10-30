"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table as TableComponent, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Users, Search, Eye, DollarSign, Download, Filter } from "lucide-react"

const mockPlayers = [
  { id: 1, full_name: 'John Player', email: 'john@example.com', phone: '+1234567890', balance: 50000, credit_limit: 100000, is_active: true },
  { id: 2, full_name: 'Jane Player', email: 'jane@example.com', phone: '+1234567891', balance: 30000, credit_limit: 50000, is_active: true },
]

export default function PlayersPage() {
  return (
    <div className="w-full max-w-none overflow-x-hidden min-h-screen">
      <header className="bg-gray-800 border-b border-gray-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-purple-400">Players</h1>
            <p className="text-gray-400 text-sm mt-1">View and manage player accounts</p>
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
        {/* Search */}
        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="p-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search players..."
                className="pl-10 bg-gray-700 border-gray-600 text-gray-200"
              />
            </div>
          </CardContent>
        </Card>

        {/* Players Table */}
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="flex items-center text-white">
              <Users className="w-5 h-5 mr-2" />
              All Players
            </CardTitle>
          </CardHeader>
          <CardContent>
            <TableComponent>
              <TableHeader>
                <TableRow className="border-gray-700">
                  <TableHead className="text-gray-400">Name</TableHead>
                  <TableHead className="text-gray-400">Email</TableHead>
                  <TableHead className="text-gray-400">Phone</TableHead>
                  <TableHead className="text-gray-400">Balance</TableHead>
                  <TableHead className="text-gray-400">Credit Limit</TableHead>
                  <TableHead className="text-gray-400">Status</TableHead>
                  <TableHead className="text-gray-400">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockPlayers.map((player) => (
                  <TableRow key={player.id} className="border-gray-700">
                    <TableCell className="font-medium">{player.full_name}</TableCell>
                    <TableCell>{player.email}</TableCell>
                    <TableCell>{player.phone}</TableCell>
                    <TableCell className="text-green-400">₹{player.balance.toLocaleString()}</TableCell>
                    <TableCell>₹{player.credit_limit.toLocaleString()}</TableCell>
                    <TableCell>
                      <Badge className={player.is_active ? 'bg-green-600' : 'bg-red-600'}>
                        {player.is_active ? 'Active' : 'Inactive'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Button variant="ghost" size="icon" className="text-purple-400 hover:text-purple-300">
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="text-green-400 hover:text-green-300">
                          <DollarSign className="w-4 h-4" />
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

