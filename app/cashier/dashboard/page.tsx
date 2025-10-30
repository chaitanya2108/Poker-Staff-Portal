"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { DollarSign, Users, Table, Activity, CreditCard, TrendingUp, ArrowUpCircle, ArrowDownCircle, Plus, Minus, Wallet, Calculator, Bell, Settings } from "lucide-react"

// Mock data for UI display
const mockStats = {
  totalTransactions: 156,
  todayTransactions: 24,
  dailyVolume: 450000,
  onlinePlayers: 42,
  activeTables: 10
}

const mockRecentTransactions = [
  { id: '1', type: 'credit', player_name: 'John Player', amount: 50000, status: 'completed', timestamp: new Date().toISOString() },
  { id: '2', type: 'cashout', player_name: 'Jane Player', amount: 30000, status: 'completed', timestamp: new Date(Date.now() - 1800000).toISOString() },
  { id: '3', type: 'credit', player_name: 'Bob Player', amount: 10000, status: 'pending', timestamp: new Date(Date.now() - 3600000).toISOString() },
]

export default function CashierDashboard() {
  return (
    <div className="w-full max-w-none overflow-x-hidden min-h-screen">
      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-purple-400">Cashier Dashboard</h1>
            <p className="text-gray-400 text-sm mt-1">Manage transactions, accounts, and financial operations</p>
          </div>
          <div className="flex items-center space-x-4">
            <button className="relative p-2 text-gray-400 hover:text-gray-200 transition-colors">
              <Bell className="w-5 h-5" />
              <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                3
              </span>
            </button>
            <button className="flex items-center space-x-2 text-gray-400 hover:text-gray-200">
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="p-6 space-y-6">
        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
          <div className="bg-gradient-to-br from-purple-600 to-purple-700 rounded-xl p-6 text-white shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-90">Total Transactions</p>
                <p className="text-3xl font-bold">{mockStats.totalTransactions}</p>
                <p className="text-xs opacity-75 mt-1">All time</p>
              </div>
              <div className="bg-white/20 p-3 rounded-full">
                <Activity className="w-8 h-8" />
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-600 to-green-700 rounded-xl p-6 text-white shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-90">Today's Transactions</p>
                <p className="text-3xl font-bold">{mockStats.todayTransactions}</p>
                <p className="text-xs opacity-75 mt-1">Processed today</p>
              </div>
              <div className="bg-white/20 p-3 rounded-full">
                <TrendingUp className="w-8 h-8" />
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl p-6 text-white shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-90">Daily Volume</p>
                <p className="text-3xl font-bold">₹{mockStats.dailyVolume.toLocaleString()}</p>
                <p className="text-xs opacity-75 mt-1">Today's total</p>
              </div>
              <div className="bg-white/20 p-3 rounded-full">
                <DollarSign className="w-8 h-8" />
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-orange-600 to-orange-700 rounded-xl p-6 text-white shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-90">Online Players</p>
                <p className="text-3xl font-bold">{mockStats.onlinePlayers}</p>
                <p className="text-xs opacity-75 mt-1">Currently active</p>
              </div>
              <div className="bg-white/20 p-3 rounded-full">
                <Users className="w-8 h-8" />
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-pink-600 to-pink-700 rounded-xl p-6 text-white shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-90">Active Tables</p>
                <p className="text-3xl font-bold">{mockStats.activeTables}</p>
                <p className="text-xs opacity-75 mt-1">Tables running</p>
              </div>
              <div className="bg-white/20 p-3 rounded-full">
                <Table className="w-8 h-8" />
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-gradient-to-r from-gray-800 to-gray-900 border border-gray-700 rounded-xl p-6 shadow-lg">
          <h3 className="text-lg font-semibold mb-4 flex items-center text-white">
            <Activity className="w-5 h-5 mr-2 text-purple-400" />
            Quick Actions
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <Button className="bg-purple-600 hover:bg-purple-700 text-white p-3 h-auto flex flex-col items-center justify-center space-y-1">
              <Plus className="w-5 h-5" />
              <span className="text-xs">Add Funds</span>
            </Button>
            <Button className="bg-blue-600 hover:bg-blue-700 text-white p-3 h-auto flex flex-col items-center justify-center space-y-1">
              <Minus className="w-5 h-5" />
              <span className="text-xs">Cash Out</span>
            </Button>
            <Button className="bg-green-600 hover:bg-green-700 text-white p-3 h-auto flex flex-col items-center justify-center space-y-1">
              <CreditCard className="w-5 h-5" />
              <span className="text-xs">Credit Request</span>
            </Button>
            <Button className="bg-orange-600 hover:bg-orange-700 text-white p-3 h-auto flex flex-col items-center justify-center space-y-1">
              <DollarSign className="w-5 h-5" />
              <span className="text-xs">Dual Account</span>
            </Button>
            <Button className="bg-indigo-600 hover:bg-indigo-700 text-white p-3 h-auto flex flex-col items-center justify-center space-y-1">
              <Table className="w-5 h-5" />
              <span className="text-xs">Table Ledger</span>
            </Button>
            <Button className="bg-teal-600 hover:bg-teal-700 text-white p-3 h-auto flex flex-col items-center justify-center space-y-1">
              <Calculator className="w-5 h-5" />
              <span className="text-xs">Rake Calculator</span>
            </Button>
          </div>
        </div>

        {/* Recent Transactions */}
        <Card className="bg-gray-800 border-gray-700">
          <div className="p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center text-white">
              <Activity className="w-5 h-5 mr-2" />
              Recent Transactions
            </h3>
            <div className="space-y-3">
              {mockRecentTransactions.map((transaction) => (
                <div key={transaction.id} className="bg-gray-700 p-4 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-3">
                      {transaction.type === 'credit' ? (
                        <ArrowUpCircle className="w-5 h-5 text-green-400" />
                      ) : (
                        <ArrowDownCircle className="w-5 h-5 text-blue-400" />
                      )}
                      <h4 className="font-medium">{transaction.player_name}</h4>
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        transaction.status === 'completed'
                          ? 'bg-green-600 text-white'
                          : 'bg-yellow-600 text-gray-900'
                      }`}>
                        {transaction.status}
                      </span>
                    </div>
                    <span className={`font-semibold ${
                      transaction.type === 'credit' ? 'text-green-400' : 'text-blue-400'
                    }`}>
                      {transaction.type === 'credit' ? '+' : '-'}₹{transaction.amount.toLocaleString()}
                    </span>
                  </div>
                  <div className="text-sm text-gray-400">
                    <p>{transaction.type === 'credit' ? 'Credit Added' : 'Cash Out'} • {new Date(transaction.timestamp).toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </main>
    </div>
  )
}

