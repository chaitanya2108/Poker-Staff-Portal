"use client"

import { Table, Users, Activity, Plus, Trophy, Shuffle, Bell, Clock, CheckCircle, XCircle } from "lucide-react"
import { DashboardHeader, StatCard, QuickActions, DataTable, RequestCard } from "@/components/dashboard"
import type { TableColumn } from "@/components/dashboard"

// Mock data for UI display
const mockStats = {
  activeTables: 8,
  onlinePlayers: 32,
  pendingSeatRequests: 4,
  totalSeats: 72
}

const mockTables = [
  { id: '1', name: 'Table 1', game_type: 'Texas Hold\'em', small_blind: 25, big_blind: 50, current_players: 6, max_players: 9, status: 'active', dealer: 'John Doe' },
  { id: '2', name: 'Table 2', game_type: 'Pot Limit Omaha', small_blind: 50, big_blind: 100, current_players: 3, max_players: 9, status: 'active', dealer: 'Jane Smith' },
]

const mockSeatRequests = [
  { id: '1', player_name: 'Player A', table_name: 'Table 1', game_type: 'Texas Hold\'em', buy_in_amount: 5000, requested_at: new Date().toISOString() },
  { id: '2', player_name: 'Player B', table_name: 'Table 2', game_type: 'Pot Limit Omaha', buy_in_amount: 10000, requested_at: new Date(Date.now() - 1800000).toISOString() },
]

export default function ManagerDashboard() {
  const tableColumns: TableColumn[] = [
    { key: 'name', label: 'Table' },
    { key: 'game_type', label: 'Game' },
    { 
      key: 'stakes', 
      label: 'Stakes',
      render: (_, row) => `₹${row.small_blind}/₹${row.big_blind}`
    },
    {
      key: 'current_players',
      label: 'Players',
      render: (_, row) => {
        const isFull = row.current_players >= row.max_players - 1
        const isHalf = row.current_players >= row.max_players / 2
        return (
          <span className="px-2 py-1 rounded-full text-xs" style={{
            backgroundColor: isFull ? '#10B981' : isHalf ? '#D4AA5A' : '#8A1A1A',
            color: isHalf && !isFull ? '#0B0F12' : '#F8FAFC'
          }}>
            {row.current_players}/{row.max_players}
          </span>
        )
      }
    },
    { 
      key: 'dealer', 
      label: 'Dealer',
      render: (value) => value || 'Unassigned'
    },
    {
      key: 'status',
      label: 'Status',
      render: (status) => (
        <span className="px-2 py-1 rounded-full text-xs" style={{
          backgroundColor: status === 'active' ? '#10B981' : status === 'waiting' ? '#D4AA5A' : '#8A1A1A',
          color: status === 'waiting' ? '#0B0F12' : '#F8FAFC'
        }}>
          {status}
        </span>
      )
    }
  ]

  const seatRequestItems = mockSeatRequests.map(request => ({
    id: request.id,
    title: request.player_name,
    subtitle: `Table: ${request.table_name} • ${request.game_type}`,
    metadata: `Requested • ${new Date(request.requested_at).toLocaleString()}`,
    amount: request.buy_in_amount,
    actions: [
      {
        label: 'Approve',
        icon: CheckCircle,
        onClick: () => console.log('Approve seat', request.id),
        variant: 'green' as const
      },
      {
        label: 'Decline',
        icon: XCircle,
        onClick: () => console.log('Decline seat', request.id),
        variant: 'red' as const
      }
    ]
  }))

  return (
    <div className="w-full max-w-none overflow-x-hidden min-h-screen">
      <DashboardHeader
        title="Manager Dashboard"
        description="Oversee table operations and player management"
        notificationCount={mockSeatRequests.length}
      />

      <main className="p-6 space-y-6">
        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Active Tables"
            value={mockStats.activeTables}
            description="Tables running"
            icon={Table}
            variant="green"
          />
          <StatCard
            title="Online Players"
            value={mockStats.onlinePlayers}
            description="Currently active"
            icon={Users}
            variant="green-bright"
          />
          <StatCard
            title="Seat Requests"
            value={mockStats.pendingSeatRequests}
            description="Pending approval"
            icon={Clock}
            variant="gold"
          />
          <StatCard
            title="Total Seats"
            value={mockStats.totalSeats}
            description="Available capacity"
            icon={Users}
            variant="green"
          />
        </div>

        {/* Quick Actions */}
        <QuickActions
          actions={[
            { label: 'Assign Dealer', icon: Shuffle, variant: 'green' },
            { label: 'Add Table', icon: Plus, variant: 'green' },
            { label: 'Tournament', icon: Trophy, variant: 'gold' },
            { label: 'Notifications', icon: Bell, variant: 'gold' },
            { label: 'Table Ledger', icon: Table, variant: 'green' },
          ]}
          columns={5}
        />

        {/* Active Tables Overview */}
        <DataTable
          title="Active Tables"
          icon={Table}
          columns={tableColumns}
          data={mockTables}
          actionButton={{
            label: 'Add Table',
            icon: Plus,
            onClick: () => console.log('Add table')
          }}
          rowActions={(row) => (
            <div className="flex items-center space-x-1">
              <button 
                className="p-1 rounded transition-colors" 
                style={{ color: '#D4AA5A' }} 
                onMouseEnter={(e) => e.currentTarget.style.color = '#C9A456'} 
                onMouseLeave={(e) => e.currentTarget.style.color = '#D4AA5A'}
              >
                <Activity className="w-4 h-4" />
              </button>
            </div>
          )}
        />

        {/* Pending Seat Requests */}
        <RequestCard
          title="Pending Seat Requests"
          icon={Clock}
          items={seatRequestItems}
          badgeCount={mockSeatRequests.length}
        />
      </main>
    </div>
  )
}
