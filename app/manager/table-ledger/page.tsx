"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table as TableComponent, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Table, DollarSign, Download, Filter, TrendingUp } from "lucide-react"

const mockTables = [
  { id: '1', name: 'Table 1' },
  { id: '2', name: 'Table 2' },
  { id: '3', name: 'Table 3' },
]

const mockTransactions = [
  { id: '1', type: 'buy_in', player_name: 'John Player', amount: 10000, chips: '10K', timestamp: '2024-01-20 10:00', table: 'Table 1' },
  { id: '2', type: 'buy_out', player_name: 'Jane Player', amount: 15000, chips: '15K', timestamp: '2024-01-20 11:30', table: 'Table 1' },
  { id: '3', type: 'rake', player_name: 'System', amount: 500, chips: '500', timestamp: '2024-01-20 12:00', table: 'Table 1' },
  { id: '4', type: 'buy_in', player_name: 'Bob Player', amount: 5000, chips: '5K', timestamp: '2024-01-20 13:00', table: 'Table 2' },
]

export default function TableLedgerPage() {
  return (
    <div className="w-full max-w-none overflow-x-hidden min-h-screen">
      <header className="bg-gray-800 border-b border-gray-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-green-400">Table Ledger</h1>
            <p className="text-gray-400 text-sm mt-1">Track all table transactions and cash flows</p>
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
                    {mockTables.map((table) => (
                      <SelectItem key={table.id} value={table.id}>{table.name}</SelectItem>
                    ))}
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
                    <SelectItem value="custom">Custom Range</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-end">
                <Button className="bg-green-600 hover:bg-green-700 text-white">
                  <Filter className="w-4 h-4 mr-2" />
                  Apply Filter
                </Button>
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
                  <p className="text-sm opacity-90">Total Buy-Ins</p>
                  <p className="text-3xl font-bold">₹{mockTransactions.filter(t => t.type === 'buy_in').reduce((sum, t) => sum + t.amount, 0).toLocaleString()}</p>
                </div>
                <TrendingUp className="w-8 h-8 opacity-80" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-blue-600 to-blue-700 border-0">
            <CardContent className="p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm opacity-90">Total Buy-Outs</p>
                  <p className="text-3xl font-bold">₹{mockTransactions.filter(t => t.type === 'buy_out').reduce((sum, t) => sum + t.amount, 0).toLocaleString()}</p>
                </div>
                <DollarSign className="w-8 h-8 opacity-80" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-purple-600 to-purple-700 border-0">
            <CardContent className="p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm opacity-90">Total Rake</p>
                  <p className="text-3xl font-bold">₹{mockTransactions.filter(t => t.type === 'rake').reduce((sum, t) => sum + t.amount, 0).toLocaleString()}</p>
                </div>
                <Table className="w-8 h-8 opacity-80" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-orange-600 to-orange-700 border-0">
            <CardContent className="p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm opacity-90">Net Position</p>
                  <p className="text-3xl font-bold">₹{(mockTransactions.filter(t => t.type === 'buy_in').reduce((sum, t) => sum + t.amount, 0) - mockTransactions.filter(t => t.type === 'buy_out').reduce((sum, t) => sum + t.amount, 0)).toLocaleString()}</p>
                </div>
                <DollarSign className="w-8 h-8 opacity-80" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Transactions Table */}
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="flex items-center text-white">
              <Table className="w-5 h-5 mr-2" />
              Transaction History
            </CardTitle>
          </CardHeader>
          <CardContent>
            <TableComponent>
              <TableHeader>
                <TableRow className="border-gray-700">
                  <TableHead className="text-gray-400">Time</TableHead>
                  <TableHead className="text-gray-400">Type</TableHead>
                  <TableHead className="text-gray-400">Player</TableHead>
                  <TableHead className="text-gray-400">Table</TableHead>
                  <TableHead className="text-gray-400">Amount</TableHead>
                  <TableHead className="text-gray-400">Chips</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockTransactions.map((transaction) => (
                  <TableRow key={transaction.id} className="border-gray-700">
                    <TableCell className="text-gray-400">{transaction.timestamp}</TableCell>
                    <TableCell>
                      <Badge
                        className={
                          transaction.type === 'buy_in'
                            ? 'bg-green-600'
                            : transaction.type === 'buy_out'
                            ? 'bg-blue-600'
                            : 'bg-purple-600'
                        }
                      >
                        {transaction.type.replace('_', ' ').toUpperCase()}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-medium">{transaction.player_name}</TableCell>
                    <TableCell>{transaction.table}</TableCell>
                    <TableCell className={transaction.type === 'buy_in' ? 'text-green-400' : transaction.type === 'buy_out' ? 'text-blue-400' : 'text-purple-400'}>
                      {transaction.type === 'buy_in' ? '+' : transaction.type === 'buy_out' ? '-' : ''}₹{transaction.amount.toLocaleString()}
                    </TableCell>
                    <TableCell>{transaction.chips}</TableCell>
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

