"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table as TableComponent, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Crown, Search, Eye, CreditCard, UserCheck, Download, DollarSign } from "lucide-react"

const mockRegisteredPlayers = [
  { id: 1, full_name: 'John Player', email: 'john@example.com', phone: '+1234567890', balance: 50000, credit_limit: 100000, credit_used: 25000, is_active: true },
  { id: 2, full_name: 'Bob Player', email: 'bob@example.com', phone: '+1234567892', balance: 75000, credit_limit: 200000, credit_used: 0, is_active: true },
]

export default function RegisteredPlayersPage() {
  return (
    <div className="w-full max-w-none overflow-x-hidden min-h-screen">
      <header className="bg-gray-800 border-b border-gray-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-purple-400">Registered Players</h1>
            <p className="text-gray-400 text-sm mt-1">KYC verified players with account access</p>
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
                placeholder="Search registered players..."
                className="pl-10 bg-gray-700 border-gray-600 text-gray-200"
              />
            </div>
          </CardContent>
        </Card>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="bg-gradient-to-br from-purple-600 to-purple-700 border-0">
            <CardContent className="p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm opacity-90">Registered Players</p>
                  <p className="text-3xl font-bold">{mockRegisteredPlayers.length}</p>
                </div>
                <Crown className="w-8 h-8 opacity-80" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-green-600 to-green-700 border-0">
            <CardContent className="p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm opacity-90">Total Balance</p>
                  <p className="text-3xl font-bold">₹{mockRegisteredPlayers.reduce((sum, p) => sum + p.balance, 0).toLocaleString()}</p>
                </div>
                <DollarSign className="w-8 h-8 opacity-80" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-blue-600 to-blue-700 border-0">
            <CardContent className="p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm opacity-90">Total Credit Limit</p>
                  <p className="text-3xl font-bold">₹{mockRegisteredPlayers.reduce((sum, p) => sum + p.credit_limit, 0).toLocaleString()}</p>
                </div>
                <CreditCard className="w-8 h-8 opacity-80" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-orange-600 to-orange-700 border-0">
            <CardContent className="p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm opacity-90">Credit Used</p>
                  <p className="text-3xl font-bold">₹{mockRegisteredPlayers.reduce((sum, p) => sum + p.credit_used, 0).toLocaleString()}</p>
                </div>
                <UserCheck className="w-8 h-8 opacity-80" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Players Table */}
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="flex items-center text-white">
              <Crown className="w-5 h-5 mr-2" />
              KYC Verified Players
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
                  <TableHead className="text-gray-400">Credit Used</TableHead>
                  <TableHead className="text-gray-400">Status</TableHead>
                  <TableHead className="text-gray-400">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockRegisteredPlayers.map((player) => (
                  <TableRow key={player.id} className="border-gray-700">
                    <TableCell className="font-medium">{player.full_name}</TableCell>
                    <TableCell>{player.email}</TableCell>
                    <TableCell>{player.phone}</TableCell>
                    <TableCell className="text-green-400">₹{player.balance.toLocaleString()}</TableCell>
                    <TableCell>₹{player.credit_limit.toLocaleString()}</TableCell>
                    <TableCell className="text-orange-400">₹{player.credit_used.toLocaleString()}</TableCell>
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

