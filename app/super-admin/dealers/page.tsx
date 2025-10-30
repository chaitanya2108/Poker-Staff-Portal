"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Table as TableComponent, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Users, UserPlus, Edit, X } from "lucide-react"

const mockDealers = [
  { id: '1', full_name: 'John Doe', email: 'john@example.com', phone: '+1234567890', is_active: true, current_table: 'Table 1' },
  { id: '2', full_name: 'Jane Smith', email: 'jane@example.com', phone: '+1234567891', is_active: true, current_table: 'Table 2' },
  { id: '3', full_name: 'Bob Johnson', email: 'bob@example.com', phone: '+1234567892', is_active: false, current_table: null },
]

export default function DealersPage() {
  return (
    <div className="w-full max-w-none overflow-x-hidden min-h-screen">
      <header className="bg-gray-800 border-b border-gray-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-yellow-400">Dealers Management</h1>
            <p className="text-gray-400 text-sm mt-1">Manage dealers and their table assignments</p>
          </div>
          <Button className="bg-yellow-600 hover:bg-yellow-700 text-gray-900">
            <UserPlus className="w-4 h-4 mr-2" />
            Add Dealer
          </Button>
        </div>
      </header>

      <main className="p-6">
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="flex items-center text-white">
              <Users className="w-5 h-5 mr-2" />
              Dealers
            </CardTitle>
          </CardHeader>
          <CardContent>
            <TableComponent>
              <TableHeader>
                <TableRow className="border-gray-700">
                  <TableHead className="text-gray-400">Name</TableHead>
                  <TableHead className="text-gray-400">Email</TableHead>
                  <TableHead className="text-gray-400">Phone</TableHead>
                  <TableHead className="text-gray-400">Current Table</TableHead>
                  <TableHead className="text-gray-400">Status</TableHead>
                  <TableHead className="text-gray-400">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockDealers.map((dealer) => (
                  <TableRow key={dealer.id} className="border-gray-700">
                    <TableCell className="font-medium">{dealer.full_name}</TableCell>
                    <TableCell>{dealer.email}</TableCell>
                    <TableCell>{dealer.phone}</TableCell>
                    <TableCell>{dealer.current_table || 'Unassigned'}</TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        dealer.is_active ? 'bg-green-600 text-white' : 'bg-red-600 text-white'
                      }`}>
                        {dealer.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Button variant="ghost" size="icon" className="text-yellow-400 hover:text-yellow-300">
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="text-red-400 hover:text-red-300">
                          <X className="w-4 h-4" />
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

