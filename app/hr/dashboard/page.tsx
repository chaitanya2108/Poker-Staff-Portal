"use client"

import { Users, UserCheck, XCircle, Clock, FileText, Calendar, UserPlus } from "lucide-react"
import { DashboardHeader, StatCard, QuickActions, RequestCard } from "@/components/dashboard"
import { Button } from "@/components/ui/button"

const mockEmployees = [
  { id: "s1", fullName: "Amit Sharma", role: "manager", email: "amit@club.com", phone: "+91 90000 00001", isActive: true, createdAt: "2024-05-12" },
  { id: "s2", fullName: "Priya Verma", role: "dealer", email: "priya@club.com", phone: "+91 90000 00002", isActive: true, createdAt: "2024-07-01" },
  { id: "s3", fullName: "Rahul Singh", role: "cashier", email: "rahul@club.com", phone: "+91 90000 00003", isActive: false, createdAt: "2024-02-20" },
  { id: "s4", fullName: "Neha Gupta", role: "gre", email: "neha@club.com", phone: "+91 90000 00004", isActive: true, createdAt: "2024-08-10" },
  { id: "s5", fullName: "Arjun Patel", role: "security", email: "", phone: "", isActive: true, createdAt: "2024-08-20" },
]

export default function HRDashboardPage() {
  const totalEmployees = mockEmployees.length
  const activeEmployees = mockEmployees.filter(e => e.isActive).length
  const inactiveEmployees = totalEmployees - activeEmployees
  const pendingDocs = mockEmployees.filter(e => !e.email).length

  const recentHires = mockEmployees.slice(0, 5).map(employee => ({
    id: employee.id,
    title: employee.fullName,
    subtitle: employee.role,
    status: employee.isActive ? 'Active' : 'Inactive',
    statusColor: employee.isActive ? 'green' as const : 'red' as const,
    customContent: (
      <div className="flex items-center space-x-3 mt-2">
        <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: '#D4AA5A' }}>
          <span className="font-semibold text-sm" style={{ color: '#0B0F12' }}>{employee.fullName.charAt(0)}</span>
        </div>
        <div className="text-sm" style={{ color: '#94A3B8' }}>
          Joined: {employee.createdAt}
        </div>
      </div>
    )
  }))

  const pendingActions = [
    {
      id: '1',
      title: 'KYC Documents',
      subtitle: `${pendingDocs} employees missing documents`,
      status: 'Pending',
      statusColor: 'red' as const,
      actions: [
        {
          label: 'Review',
          onClick: () => console.log('Review KYC docs'),
          variant: 'red' as const
        }
      ]
    },
    {
      id: '2',
      title: 'Contract Renewals',
      subtitle: '2 contracts expiring this month',
      status: 'Pending',
      statusColor: 'gold' as const,
      actions: [
        {
          label: 'Review',
          onClick: () => console.log('Review contracts'),
          variant: 'green' as const
        }
      ]
    }
  ]

  return (
    <div className="w-full max-w-none overflow-x-hidden min-h-screen">
      <DashboardHeader
        title="HR Portal"
        description="Comprehensive staff management and HR operations"
      />

      <main className="p-6 space-y-6">
        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Total Employees"
            value={totalEmployees}
            description="Staff & Dealers Combined"
            icon={Users}
            variant="gold"
          />
          <StatCard
            title="Active Staff"
            value={activeEmployees}
            description="Currently Working"
            icon={UserCheck}
            variant="green-bright"
          />
          <StatCard
            title="Inactive Staff"
            value={inactiveEmployees}
            description="Need Attention"
            icon={XCircle}
            variant="red"
          />
          <StatCard
            title="Pending Reviews"
            value={pendingDocs}
            description="Documents Missing"
            icon={Clock}
            variant="gold"
          />
        </div>

        {/* Quick Actions */}
        <QuickActions
          actions={[
            { label: 'Add Employee', icon: UserPlus, variant: 'gold' },
            { label: 'View Staff', icon: Users, variant: 'green' },
            { label: 'Review Docs', icon: FileText, variant: 'green' },
            { label: 'Calendar', icon: Calendar, variant: 'gold' },
          ]}
          columns={4}
        />

        {/* Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <RequestCard
            title="Recent Hires"
            icon={Users}
            items={recentHires}
            emptyMessage="No recent hires"
          />
          <RequestCard
            title="Pending Actions"
            icon={Clock}
            items={pendingActions}
            badgeCount={pendingActions.length}
          />
        </div>
      </main>
    </div>
  )
}
