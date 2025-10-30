"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table as TableComponent, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { DollarSign, Search, Download, Filter, Wallet } from "lucide-react"

const mockAccounts = [
  { id: 1, player_name: 'John Player', regular_balance: 50000, credit_balance: 25000, credit_limit: 100000, total_deposits: 75000, total_withdrawals: 20000 },
  { id: 2, player_name: 'Jane Player', regular_balance: 30000, credit_balance: 0, credit_limit: 50000, total_deposits: 40000, total_withdrawals: 10000 },
]

export default function AccountsPage() {
  return (
    <div className="w-full max-w-none overflow-x-hidden min-h-screen">
      <header className="bg-gray-800 border-b border-gray-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-purple-400">Accounts</h1>
            <p className="text-gray-400 text-sm mt-1">View and manage all player accounts</p>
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
                placeholder="Search accounts..."
                className="pl-10 bg-gray-700 border-gray-600 text-gray-200"
              />
            </div>
          </CardContent>
        </Card>

        {/* Accounts Table */}
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="flex items-center text-white">
              <Wallet className="w-5 h-5 mr-2" />
              All Accounts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <TableComponent>
              <TableHeader>
                <TableRow className="border-gray-700">
                  <TableHead className="text-gray-400">Player</TableHead>
                  <TableHead className="text-gray-400">Regular Balance</TableHead>
                  <TableHead className="text-gray-400">Credit Balance</TableHead>
                  <TableHead className="text-gray-400">Credit Limit</TableHead>
                  <TableHead className="text-gray-400">Total Deposits</TableHead>
                  <TableHead className="text-gray-400">Total Withdrawals</TableHead>
                  <TableHead className="text-gray-400">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockAccounts.map((account) => (
                  <TableRow key={account.id} className="border-gray-700">
                    <TableCell className="font-medium">{account.player_name}</TableCell>
                    <TableCell className="text-green-400">₹{account.regular_balance.toLocaleString()}</TableCell>
                    <TableCell className={account.credit_balance > 0 ? 'text-orange-400' : 'text-gray-400'}>₹{account.credit_balance.toLocaleString()}</TableCell>
                    <TableCell>₹{account.credit_limit.toLocaleString()}</TableCell>
                    <TableCell className="text-blue-400">₹{account.total_deposits.toLocaleString()}</TableCell>
                    <TableCell className="text-red-400">₹{account.total_withdrawals.toLocaleString()}</TableCell>
                    <TableCell>
                      <Button variant="ghost" size="sm" className="text-purple-400 hover:text-purple-300">
                        View Details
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

