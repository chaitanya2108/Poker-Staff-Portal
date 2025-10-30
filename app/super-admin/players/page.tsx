"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table as TableComponent, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Users, Search, Eye, FileCheck, Shield, Download, Filter } from "lucide-react"

const mockPlayers = [
  { id: 1, full_name: 'John Player', email: 'john@example.com', phone: '+1234567890', kyc_status: 'verified', is_active: true, balance: 50000, created_at: '2024-01-15' },
  { id: 2, full_name: 'Jane Player', email: 'jane@example.com', phone: '+1234567891', kyc_status: 'pending', is_active: true, balance: 30000, created_at: '2024-01-20' },
  { id: 3, full_name: 'Bob Player', email: 'bob@example.com', phone: '+1234567892', kyc_status: 'verified', is_active: false, balance: 0, created_at: '2024-02-01' },
  { id: 4, full_name: 'Alice Player', email: 'alice@example.com', phone: '+1234567893', kyc_status: 'rejected', is_active: false, balance: 0, created_at: '2024-02-10' },
]

export default function PlayersPage() {
  return (
    <div className="w-full max-w-none overflow-x-hidden min-h-screen">
      <header className="bg-gray-800 border-b border-gray-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-yellow-400">Players</h1>
            <p className="text-gray-400 text-sm mt-1">Manage all players and their information</p>
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="outline" className="bg-gray-700 border-gray-600 text-gray-200 hover:bg-gray-600">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </div>
        </div>
      </header>

      <main className="p-6">
        {/* Search and Filters */}
        <Card className="bg-gray-800 border-gray-700 mb-6">
          <CardContent className="p-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder="Search by name, email, or phone..."
                    className="pl-10 bg-gray-700 border-gray-600 text-gray-200"
                  />
                </div>
              </div>
              <Button variant="outline" className="bg-gray-700 border-gray-600 text-gray-200 hover:bg-gray-600">
                <Filter className="w-4 h-4 mr-2" />
                Filter
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <Card className="bg-gradient-to-br from-blue-600 to-blue-700 border-0">
            <CardContent className="p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm opacity-90">Total Players</p>
                  <p className="text-3xl font-bold">{mockPlayers.length}</p>
                </div>
                <Users className="w-8 h-8 opacity-80" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-green-600 to-green-700 border-0">
            <CardContent className="p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm opacity-90">Active Players</p>
                  <p className="text-3xl font-bold">{mockPlayers.filter(p => p.is_active).length}</p>
                </div>
                <Shield className="w-8 h-8 opacity-80" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-yellow-600 to-yellow-700 border-0">
            <CardContent className="p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm opacity-90">Pending KYC</p>
                  <p className="text-3xl font-bold">{mockPlayers.filter(p => p.kyc_status === 'pending').length}</p>
                </div>
                <FileCheck className="w-8 h-8 opacity-80" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-purple-600 to-purple-700 border-0">
            <CardContent className="p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm opacity-90">Verified Players</p>
                  <p className="text-3xl font-bold">{mockPlayers.filter(p => p.kyc_status === 'verified').length}</p>
                </div>
                <Shield className="w-8 h-8 opacity-80" />
              </div>
            </CardContent>
          </Card>
        </div>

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
                  <TableHead className="text-gray-400">KYC Status</TableHead>
                  <TableHead className="text-gray-400">Balance</TableHead>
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
                    <TableCell>
                      <Badge
                        variant={
                          player.kyc_status === 'verified'
                            ? 'default'
                            : player.kyc_status === 'pending'
                            ? 'secondary'
                            : 'destructive'
                        }
                        className={
                          player.kyc_status === 'verified'
                            ? 'bg-green-600'
                            : player.kyc_status === 'pending'
                            ? 'bg-yellow-600'
                            : 'bg-red-600'
                        }
                      >
                        {player.kyc_status}
                      </Badge>
                    </TableCell>
                    <TableCell>₹{player.balance.toLocaleString()}</TableCell>
                    <TableCell>
                      <Badge className={player.is_active ? 'bg-green-600' : 'bg-red-600'}>
                        {player.is_active ? 'Active' : 'Inactive'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="icon" className="text-blue-400 hover:text-blue-300">
                        <Eye className="w-4 h-4" />
                      </Button>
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

