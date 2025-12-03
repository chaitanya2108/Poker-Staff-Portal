"use client"

import { DollarSign, Users, Table, Activity, CreditCard, TrendingUp, ArrowUpCircle, ArrowDownCircle, Plus, Minus, Calculator, Gift } from "lucide-react"
import { DashboardHeader, StatCard, QuickActions, RequestCard } from "@/components/dashboard"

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
  const transactionItems = mockRecentTransactions.map(transaction => ({
    id: transaction.id,
    title: transaction.player_name,
    metadata: `${transaction.type === 'credit' ? 'Credit Added' : 'Cash Out'} • ${new Date(transaction.timestamp).toLocaleString()}`,
    status: transaction.status,
    statusColor: transaction.status === 'completed' ? 'green' as const : 'gold' as const,
    customContent: (
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          {transaction.type === 'credit' ? (
            <ArrowUpCircle className="w-5 h-5" style={{ color: '#10B981' }} />
          ) : (
            <ArrowDownCircle className="w-5 h-5" style={{ color: '#D4AA5A' }} />
          )}
          <span className="px-2 py-1 rounded-full text-xs" style={{
            backgroundColor: transaction.status === 'completed' ? '#10B981' : '#D4AA5A',
            color: transaction.status === 'completed' ? '#F8FAFC' : '#0B0F12'
          }}>
            {transaction.status}
          </span>
        </div>
        <span className="font-semibold" style={{ color: transaction.type === 'credit' ? '#10B981' : '#D4AA5A' }}>
          {transaction.type === 'credit' ? '+' : '-'}₹{transaction.amount.toLocaleString()}
        </span>
      </div>
    )
  }))

  return (
    <div className="w-full max-w-none overflow-x-hidden min-h-screen">
      <DashboardHeader
        title="Cashier Dashboard"
        description="Manage transactions, accounts, and financial operations"
        notificationCount={3}
      />

      <main className="p-6 space-y-6">
        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
          <StatCard
            title="Total Transactions"
            value={mockStats.totalTransactions}
            description="All time"
            icon={Activity}
            variant="gold"
          />
          <StatCard
            title="Today's Transactions"
            value={mockStats.todayTransactions}
            description="Processed today"
            icon={TrendingUp}
            variant="green"
          />
          <StatCard
            title="Daily Volume"
            value={`₹${mockStats.dailyVolume.toLocaleString()}`}
            description="Today's total"
            icon={DollarSign}
            variant="green-bright"
          />
          <StatCard
            title="Online Players"
            value={mockStats.onlinePlayers}
            description="Currently active"
            icon={Users}
            variant="green"
          />
          <StatCard
            title="Active Tables"
            value={mockStats.activeTables}
            description="Tables running"
            icon={Table}
            variant="green"
          />
        </div>

        {/* Quick Actions */}
        <QuickActions
          actions={[
            { label: 'Add Funds', icon: Plus, variant: 'gold' },
            { label: 'Cash Out', icon: Minus, variant: 'green' },
            { label: 'Credit Request', icon: CreditCard, variant: 'green' },
            { label: 'Dual Account', icon: DollarSign, variant: 'gold' },
            { label: 'Table Ledger', icon: Table, variant: 'green' },
            { label: 'Rake Calculator', icon: Calculator, variant: 'gold' },
          ]}
          columns={6}
        />

        {/* Recent Transactions */}
        <RequestCard
          title="Recent Transactions"
          icon={Activity}
          items={transactionItems}
        />
      </main>
    </div>
  )
}
