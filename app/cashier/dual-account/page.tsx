"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Table as TableComponent, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Wallet, CreditCard, ArrowUpRight, ArrowDownRight, Search, Plus } from "lucide-react"

const mockPlayers = [
  { id: 1, full_name: 'John Player', email: 'john@example.com', balance: 50000, credit_balance: 25000, credit_limit: 100000 },
  { id: 2, full_name: 'Jane Player', email: 'jane@example.com', balance: 30000, credit_balance: 0, credit_limit: 50000 },
]

const mockTransactions = [
  { id: '1', type: 'cash_in', player_name: 'John Player', amount: 10000, account_type: 'regular', timestamp: '2024-01-20 10:00', status: 'completed' },
  { id: '2', type: 'cash_out', player_name: 'Jane Player', amount: 5000, account_type: 'regular', timestamp: '2024-01-20 11:30', status: 'completed' },
  { id: '3', type: 'add_credit', player_name: 'John Player', amount: 10000, account_type: 'credit', timestamp: '2024-01-20 12:00', status: 'completed' },
]

export default function DualAccountPage() {
  return (
    <div className="w-full max-w-none overflow-x-hidden min-h-screen">
      <header className="bg-gray-800 border-b border-gray-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-purple-400">Dual Account Management</h1>
            <p className="text-gray-400 text-sm mt-1">Manage player regular and credit accounts</p>
          </div>
        </div>
      </header>

      <main className="p-6 space-y-6">
        {/* Player Search and Selection */}
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="flex items-center text-white">
              <Search className="w-5 h-5 mr-2" />
              Select Player
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search by name, email, or phone..."
                className="pl-10 bg-gray-700 border-gray-600 text-gray-200"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Select>
                <SelectTrigger className="bg-gray-700 border-gray-600 text-gray-200">
                  <SelectValue placeholder="Select transaction type" />
                </SelectTrigger>
                <SelectContent className="bg-gray-800 border-gray-700">
                  <SelectItem value="cash_in">Cash In</SelectItem>
                  <SelectItem value="cash_out">Cash Out</SelectItem>
                  <SelectItem value="add_credit">Add Credit</SelectItem>
                  <SelectItem value="clear_credit">Clear Credit</SelectItem>
                </SelectContent>
              </Select>
              <Select>
                <SelectTrigger className="bg-gray-700 border-gray-600 text-gray-200">
                  <SelectValue placeholder="Account type" />
                </SelectTrigger>
                <SelectContent className="bg-gray-800 border-gray-700">
                  <SelectItem value="regular">Regular Account</SelectItem>
                  <SelectItem value="credit">Credit Account</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Transaction Form */}
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="flex items-center text-white">
              <Wallet className="w-5 h-5 mr-2" />
              Process Transaction
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="amount" className="text-gray-300">Amount</Label>
                <Input id="amount" type="number" placeholder="Enter amount" className="bg-gray-700 border-gray-600 text-gray-200" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes" className="text-gray-300">Notes</Label>
                <Textarea id="notes" placeholder="Transaction notes" className="bg-gray-700 border-gray-600 text-gray-200" rows={3} />
              </div>
            </div>
            <Button className="w-full bg-purple-600 hover:bg-purple-700 text-white">
              <Plus className="w-4 h-4 mr-2" />
              Process Transaction
            </Button>
          </CardContent>
        </Card>

        {/* Recent Transactions */}
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="flex items-center text-white">
              <CreditCard className="w-5 h-5 mr-2" />
              Recent Transactions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <TableComponent>
              <TableHeader>
                <TableRow className="border-gray-700">
                  <TableHead className="text-gray-400">Time</TableHead>
                  <TableHead className="text-gray-400">Player</TableHead>
                  <TableHead className="text-gray-400">Type</TableHead>
                  <TableHead className="text-gray-400">Account</TableHead>
                  <TableHead className="text-gray-400">Amount</TableHead>
                  <TableHead className="text-gray-400">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockTransactions.map((transaction) => (
                  <TableRow key={transaction.id} className="border-gray-700">
                    <TableCell className="text-gray-400">{transaction.timestamp}</TableCell>
                    <TableCell className="font-medium">{transaction.player_name}</TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        {transaction.type === 'cash_in' || transaction.type === 'add_credit' ? (
                          <ArrowUpRight className="w-4 h-4 text-green-400" />
                        ) : (
                          <ArrowDownRight className="w-4 h-4 text-blue-400" />
                        )}
                        <span className="capitalize">{transaction.type.replace('_', ' ')}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={transaction.account_type === 'regular' ? 'bg-blue-600' : 'bg-purple-600'}>
                        {transaction.account_type}
                      </Badge>
                    </TableCell>
                    <TableCell className={transaction.type === 'cash_out' ? 'text-blue-400' : 'text-green-400'}>
                      {transaction.type === 'cash_out' ? '-' : '+'}₹{transaction.amount.toLocaleString()}
                    </TableCell>
                    <TableCell>
                      <Badge className="bg-green-600">{transaction.status}</Badge>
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
