"use client"

import { Table, Users, FileCheck, Activity, TrendingUp, UserPlus, FileText } from "lucide-react"
import { DashboardHeader, StatCard, QuickActions, RequestCard } from "@/components/dashboard"

// Mock data for UI display
const mockStats = {
  activeTables: 8,
  onlinePlayers: 42,
  pendingKyc: 5,
  dailyRevenue: 125000
}

const mockKycRequests = [
  { id: 1, full_name: 'John Player', email: 'john@example.com', status: 'pending', created_at: '2024-01-20 10:00' },
  { id: 2, full_name: 'Jane Player', email: 'jane@example.com', status: 'pending', created_at: '2024-01-20 09:30' },
  { id: 3, full_name: 'Bob Player', email: 'bob@example.com', status: 'pending', created_at: '2024-01-20 08:15' },
]

export default function GREDashboard() {
  const kycRequestItems = mockKycRequests.map(request => ({
    id: request.id,
    title: request.full_name,
    subtitle: request.email,
    status: 'Pending',
    statusColor: 'gold' as const,
    actions: [
      {
        label: 'Review',
        onClick: () => console.log('Review KYC', request.id),
        variant: 'green' as const
      }
    ]
  }))

  return (
    <div className="w-full max-w-none overflow-x-hidden min-h-screen">
      <DashboardHeader
        title="Guest Relations Executive Dashboard"
        description="Monitor tables, players, and KYC reviews"
        notificationCount={mockStats.pendingKyc}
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
            title="Pending KYC"
            value={mockStats.pendingKyc}
            description="Awaiting review"
            icon={FileCheck}
            variant="red"
          />
          <StatCard
            title="Daily Revenue"
            value={`₹${mockStats.dailyRevenue.toLocaleString()}`}
            description="Today's earnings"
            icon={TrendingUp}
            variant="gold"
          />
        </div>

        {/* Quick Actions */}
        <QuickActions
          actions={[
            { label: 'Create Player', icon: UserPlus, variant: 'gold' },
            { label: 'Refresh Data', icon: Activity, variant: 'green' },
            { label: 'Review KYC', icon: FileCheck, variant: 'green' },
            { label: 'View Players', icon: Users, variant: 'green' },
          ]}
          columns={4}
        />

        {/* Recent KYC Requests */}
        <RequestCard
          title="Recent KYC Requests"
          icon={FileCheck}
          items={kycRequestItems}
          emptyMessage="No pending KYC requests"
          emptyIcon={FileText}
        />
      </main>
    </div>
  )
}
