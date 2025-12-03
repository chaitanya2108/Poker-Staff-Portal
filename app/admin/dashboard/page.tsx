"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Table, Users, FileCheck, Activity, UserPlus, Plus, Trophy, Shuffle, BarChart3, Eye, Edit, Bell, Gift, MessageCircle, Clock, TrendingUp, DollarSign, CheckCircle, XCircle, Trash2, Search, Filter, CheckCircle2, Play } from "lucide-react"
import { DashboardHeader, StatCard, QuickActions, DataTable, RequestCard } from "@/components/dashboard"
import type { TableColumn } from "@/components/dashboard"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { dashboardApi } from "@/lib/api"
import { ToastProvider, useToast } from "@/components/ui/toast"

function AdminDashboardContent() {
  const router = useRouter()
  const { showToast } = useToast()
  const [activeTab, setActiveTab] = useState<'staff' | 'waitlist'>('staff')
  const [showAddStaffDialog, setShowAddStaffDialog] = useState(false)
  const [showAssignTableDialog, setShowAssignTableDialog] = useState(false)
  const [selectedPlayer, setSelectedPlayer] = useState<any>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [waitlistFilter, setWaitlistFilter] = useState<'all' | 'waiting' | 'seated' | 'available'>('all')
  const [loading, setLoading] = useState(true)
  
  // Data state
  const [stats, setStats] = useState({
    activeTables: 0,
    onlinePlayers: 0,
    pendingKyc: 0,
    dailyRevenue: 0,
    activeDealers: 0,
    waitlistPlayers: 0,
    totalOffers: 0,
    todayTransactions: 0
  })
  const [tables, setTables] = useState<any[]>([])
  const [kycRequests, setKycRequests] = useState<any[]>([])
  const [staff, setStaff] = useState<any[]>([])
  const [waitlist, setWaitlist] = useState<any[]>([])
  const [recentActivity, setRecentActivity] = useState<any[]>([])
  
  // Add Staff Form State
  const [staffForm, setStaffForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    role: 'CASHIER',
    password: ''
  })

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    setLoading(true)
    try {
      // Fetch dashboard summary
      const summary = await dashboardApi.getDashboardSummary()
      setStats({
        activeTables: summary.activeTables || 0,
        onlinePlayers: summary.onlinePlayers || 0,
        pendingKyc: summary.pendingKycRequests || 0,
        dailyRevenue: Number(summary.dailyRevenue || '0') / 100, // Convert from cents
        activeDealers: 0, // Will be fetched separately
        waitlistPlayers: 0, // Will be fetched separately
        totalOffers: 0, // Not available in summary
        todayTransactions: 0 // Not available in summary
      })

      // Fetch active tables
      try {
        const activeTables = await dashboardApi.listTables({ status: 'OPEN' })
        setTables(activeTables.slice(0, 10).map((table: any) => ({
          id: table.id,
          name: table.name,
          game_type: table.gameType,
          small_blind: parseInt(table.stakes?.split('/')[0] || '0'),
          big_blind: parseInt(table.stakes?.split('/')[1] || '0'),
          current_players: 0, // TODO: Get from table seats
          max_players: table.maxSeats || 9,
          status: table.status === 'OPEN' ? 'active' : 'waiting',
          dealer: null // TODO: Get from dealer assignments
        })))
      } catch (error: any) {
        console.warn('Failed to fetch tables:', error)
        setTables([])
      }

      // Fetch pending KYC requests
      try {
        const kyc = await dashboardApi.listKycRequests({ status: 'PENDING', limit: 5 })
        setKycRequests(kyc.map((req: any) => ({
          id: req.id,
          full_name: req.fullName || req.full_name || req.playerName || 'Unknown',
          email: req.email || '',
          created_at: req.createdAt || req.created_at || new Date().toISOString()
        })))
      } catch (error: any) {
        console.warn('Failed to fetch KYC requests:', error)
        setKycRequests([])
      }

      // Fetch staff members
      try {
        const staffList = await dashboardApi.listUsers({ active: true })
        // Filter for staff roles (exclude players)
        const staffRoles = ['SUPER_ADMIN', 'ADMIN', 'MANAGER', 'CASHIER', 'GRE', 'HR', 'FNB']
        const filteredStaff = staffList
          .filter((user: any) => {
            const role = user.role || user.roles?.[0]
            return staffRoles.includes(role)
          })
          .slice(0, 3)
          .map((user: any) => ({
            id: user.id,
            full_name: `${user.profile?.firstName || ''} ${user.profile?.lastName || ''}`.trim() || user.email,
            email: user.email,
            role: user.role || user.roles?.[0] || 'STAFF',
            is_active: user.isActive !== false
          }))
        setStaff(filteredStaff)
      } catch (error: any) {
        console.warn('Failed to fetch staff:', error)
        setStaff([])
      }

      // Fetch waitlist
      try {
        const waitlistData = await dashboardApi.getWaitlist({ limit: 10 })
        setWaitlist(waitlistData.map((entry: any) => ({
          id: entry.id,
          player_name: entry.playerName || entry.player_name || 'Unknown',
          nickname: entry.alias || entry.nickname || null,
          email: entry.email || '',
          phone: entry.phone || null,
          game_type: entry.gameType || entry.game_type || 'Texas Hold\'em',
          buy_in_min: entry.buyInMin ? (typeof entry.buyInMin === 'string' ? parseInt(entry.buyInMin, 10) : entry.buyInMin) : 0,
          buy_in_max: entry.buyInMax ? (typeof entry.buyInMax === 'string' ? parseInt(entry.buyInMax, 10) : entry.buyInMax) : 0,
          session_time: entry.sessionTime || entry.session_time || null,
          status: entry.status || 'waiting',
          preferred_seat: entry.preferredSeat || entry.preferred_seat || null,
          table_waiting: entry.tableName || entry.table_name || null
        })))
        setStats(prev => ({ ...prev, waitlistPlayers: waitlistData.length }))
      } catch (error: any) {
        console.warn('Failed to fetch waitlist:', error)
        setWaitlist([])
      }

      // Fetch active dealers count
      try {
        const dealers = await dashboardApi.listDealers({ is_active: true })
        setStats(prev => ({ ...prev, activeDealers: dealers.length }))
      } catch (error: any) {
        console.warn('Failed to fetch dealers:', error)
      }

      // Fetch recent activity (audit logs)
      try {
        const logs = await dashboardApi.getAuditLogs({ limit: 4 })
        setRecentActivity(logs.map((log: any) => {
          let icon = Activity
          let message = log.description || `${log.action} on ${log.entityType}`
          if (log.entityType?.toLowerCase().includes('table')) icon = Table
          else if (log.entityType?.toLowerCase().includes('player') || log.entityType?.toLowerCase().includes('user')) icon = Users
          else if (log.entityType?.toLowerCase().includes('kyc')) icon = FileCheck
          else if (log.entityType?.toLowerCase().includes('dealer')) icon = Shuffle
          
          const timeAgo = new Date(log.createdAt)
          const now = new Date()
          const diffMs = now.getTime() - timeAgo.getTime()
          const diffMins = Math.floor(diffMs / 60000)
          const diffHours = Math.floor(diffMins / 60)
          let timeStr = ''
          if (diffMins < 1) timeStr = 'Just now'
          else if (diffMins < 60) timeStr = `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`
          else if (diffHours < 24) timeStr = `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`
          else timeStr = `${Math.floor(diffHours / 24)} day${Math.floor(diffHours / 24) > 1 ? 's' : ''} ago`

          return {
            id: log.id,
            type: log.action?.toLowerCase() || 'activity',
            message,
            time: timeStr,
            icon
          }
        }))
      } catch (error: any) {
        console.warn('Failed to fetch recent activity:', error)
        setRecentActivity([])
      }
    } catch (error: any) {
      console.error('Failed to fetch dashboard data:', error)
      if (!error.is404) {
        showToast('error', 'Failed to load dashboard data')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleEditStaff = (staffId: string) => {
    router.push(`/admin/staff?edit=${staffId}`)
  }

  const handleDeleteStaff = async (staffId: string) => {
    if (confirm('Are you sure you want to delete this staff member?')) {
      try {
        await dashboardApi.deleteUser(staffId)
        showToast('success', 'Staff member deleted successfully')
        // Refresh staff list
        const staffList = await dashboardApi.listUsers({ active: true })
        const staffRoles = ['SUPER_ADMIN', 'ADMIN', 'MANAGER', 'CASHIER', 'GRE', 'HR', 'FNB']
        const filteredStaff = staffList
          .filter((user: any) => {
            const role = user.role || user.roles?.[0]
            return staffRoles.includes(role)
          })
          .slice(0, 3)
          .map((user: any) => ({
            id: user.id,
            full_name: `${user.profile?.firstName || ''} ${user.profile?.lastName || ''}`.trim() || user.email,
            email: user.email,
            role: user.role || user.roles?.[0] || 'STAFF',
            is_active: user.isActive !== false
          }))
        setStaff(filteredStaff)
      } catch (error: any) {
        console.error('Failed to delete staff:', error)
        showToast('error', error.message || 'Failed to delete staff member')
      }
    }
  }

  const handleAddStaff = () => {
    setShowAddStaffDialog(true)
  }

  const handleSubmitStaff = async () => {
    try {
      await dashboardApi.createUser({
        email: staffForm.email,
        password: staffForm.password,
        role: staffForm.role as any,
        profile: {
          firstName: staffForm.fullName.split(' ')[0] || '',
          lastName: staffForm.fullName.split(' ').slice(1).join(' ') || '',
          phone: staffForm.phone || undefined
        }
      })
      showToast('success', 'Staff member created successfully')
      setShowAddStaffDialog(false)
      setStaffForm({ fullName: '', email: '', phone: '', role: 'CASHIER', password: '' })
      // Refresh staff list
      const staffList = await dashboardApi.listUsers({ active: true })
      const staffRoles = ['SUPER_ADMIN', 'ADMIN', 'MANAGER', 'CASHIER', 'GRE', 'HR', 'FNB']
      const filteredStaff = staffList
        .filter((user: any) => {
          const role = user.role || user.roles?.[0]
          return staffRoles.includes(role)
        })
        .slice(0, 3)
        .map((user: any) => ({
          id: user.id,
          full_name: `${user.profile?.firstName || ''} ${user.profile?.lastName || ''}`.trim() || user.email,
          email: user.email,
          role: user.role || user.roles?.[0] || 'STAFF',
          is_active: user.isActive !== false
        }))
      setStaff(filteredStaff)
    } catch (error: any) {
      console.error('Failed to create staff:', error)
      showToast('error', error.message || 'Failed to create staff member')
    }
  }

  const handleAssignTable = (player: any) => {
    setSelectedPlayer(player)
    setShowAssignTableDialog(true)
  }

  const handleSubmitAssignTable = () => {
    console.log('Assign player to table:', selectedPlayer)
    // TODO: Implement assign table API call
    setShowAssignTableDialog(false)
    setSelectedPlayer(null)
  }

  // Filter waitlist based on active filter and search query
  const filteredWaitlist = waitlist.filter((player) => {
    // Apply status filter
    let matchesFilter = true
    if (waitlistFilter === 'waiting') {
      matchesFilter = player.status === 'waiting'
    } else if (waitlistFilter === 'seated') {
      matchesFilter = player.status === 'seated'
    } else if (waitlistFilter === 'available') {
      // For available, we might want to show players who can be seated
      // For now, we'll just show all if this filter is selected
      matchesFilter = true
    }
    // else 'all' shows everything

    // Apply search query filter
    const matchesSearch = searchQuery === '' || 
      player.player_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      player.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      player.phone.includes(searchQuery)

    return matchesFilter && matchesSearch
  })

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

  const handleKycReview = (id: string) => {
    router.push(`/admin/kyc?id=${id}`)
  }

  const handleKycApprove = async (id: string) => {
    try {
      await dashboardApi.approveKycRequest(id)
      showToast('success', 'KYC request approved')
      // Refresh KYC requests
      const kyc = await dashboardApi.listKycRequests({ status: 'PENDING', limit: 5 })
      setKycRequests(kyc.map((req: any) => ({
        id: req.id,
        full_name: req.fullName || req.full_name || req.playerName || 'Unknown',
        email: req.email || '',
        created_at: req.createdAt || req.created_at || new Date().toISOString()
      })))
      // Refresh stats
      const summary = await dashboardApi.getDashboardSummary()
      setStats(prev => ({ ...prev, pendingKyc: summary.pendingKycRequests || 0 }))
    } catch (error: any) {
      console.error('Failed to approve KYC:', error)
      showToast('error', error.message || 'Failed to approve KYC request')
    }
  }

  const handleKycReject = async (id: string) => {
    try {
      await dashboardApi.rejectKycRequest(id, { reason: 'Rejected from dashboard' })
      showToast('success', 'KYC request rejected')
      // Refresh KYC requests
      const kyc = await dashboardApi.listKycRequests({ status: 'PENDING', limit: 5 })
      setKycRequests(kyc.map((req: any) => ({
        id: req.id,
        full_name: req.fullName || req.full_name || req.playerName || 'Unknown',
        email: req.email || '',
        created_at: req.createdAt || req.created_at || new Date().toISOString()
      })))
      // Refresh stats
      const summary = await dashboardApi.getDashboardSummary()
      setStats(prev => ({ ...prev, pendingKyc: summary.pendingKycRequests || 0 }))
    } catch (error: any) {
      console.error('Failed to reject KYC:', error)
      showToast('error', error.message || 'Failed to reject KYC request')
    }
  }

  const kycRequestItems = kycRequests.map(request => ({
    id: request.id,
    title: request.full_name,
    subtitle: request.email,
    metadata: `Created • ${new Date(request.created_at).toLocaleString()}`,
    status: 'Pending',
    statusColor: 'red' as const,
    actions: [
      {
        label: 'Review',
        icon: Eye,
        onClick: () => handleKycReview(request.id),
        variant: 'green' as const
      },
      {
        label: 'Approve',
        icon: CheckCircle,
        onClick: () => handleKycApprove(request.id),
        variant: 'green' as const
      },
      {
        label: 'Reject',
        icon: XCircle,
        onClick: () => handleKycReject(request.id),
        variant: 'red' as const
      }
    ]
  }))

  return (
    <div className="w-full max-w-none overflow-x-hidden min-h-screen bg-gray-900">
      <DashboardHeader
        title="Admin Dashboard"
        description="Manage operations and oversee daily activities"
        notificationCount={kycRequests.length}
      />

      <main className="p-6 space-y-6">
        {/* Statistics Cards */}
        {loading ? (
          <div className="text-center py-8" style={{ color: '#94A3B8' }}>
            <p>Loading dashboard data...</p>
          </div>
        ) : (
          <>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Active Tables"
                value={stats.activeTables}
            description="Tables running"
            icon={Table}
            variant="green"
          />
          <StatCard
            title="Online Players"
                value={stats.onlinePlayers}
            description="Currently active"
            icon={Users}
            variant="green-bright"
          />
          <StatCard
            title="Pending KYC"
                value={stats.pendingKyc}
            description="Awaiting review"
            icon={FileCheck}
            variant="red"
          />
          <StatCard
            title="Daily Revenue"
                value={`₹${stats.dailyRevenue.toLocaleString('en-IN')}`}
            description="Today's earnings"
            icon={Activity}
            variant="gold"
          />
        </div>

            {/* Additional Stats Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard
                title="Active Dealers"
                value={stats.activeDealers}
                description="Currently assigned"
                icon={Users}
                variant="green"
              />
              <StatCard
                title="Waitlist"
                value={stats.waitlistPlayers}
                description="Players waiting"
                icon={Clock}
                variant="gold"
              />
              <StatCard
                title="Active Offers"
                value={stats.totalOffers}
                description="Promotional offers"
                icon={Gift}
                variant="green-bright"
              />
              <StatCard
                title="Transactions"
                value={stats.todayTransactions}
                description="Today's count"
                icon={TrendingUp}
                variant="green"
              />
            </div>
          </>
        )}

        {/* Quick Actions */}
        <QuickActions
          actions={[
            { label: 'Add Staff', icon: UserPlus, variant: 'green', onClick: () => router.push('/admin/staff') },
            { label: 'Add Dealer', icon: Users, variant: 'green', onClick: () => router.push('/admin/dealers') },
            { label: 'New Table', icon: Plus, variant: 'gold', onClick: () => router.push('/admin/tables') },
            { label: 'Assign Dealer', icon: Shuffle, variant: 'gold', onClick: () => router.push('/admin/tables') },
            { label: 'Offers', icon: Gift, variant: 'green', onClick: () => router.push('/admin/offers') },
            { label: 'Reports', icon: BarChart3, variant: 'gold', onClick: () => router.push('/admin/reports') },
            { label: 'Chat', icon: MessageCircle, variant: 'green', onClick: () => router.push('/admin/chat') },
            { label: 'Notifications', icon: Bell, variant: 'gold', onClick: () => router.push('/admin/push-notifications') },
          ]}
          columns={4}
        />

        {/* Staff and Waitlist Combined Card with Tabs */}
        <Card style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A', borderWidth: '2px' }}>
          <div className="p-6">
            {/* Tab Navigation */}
            <div className="flex items-center space-x-1 mb-6" style={{ backgroundColor: '#0B0F12', padding: '4px', borderRadius: '8px' }}>
              <button
                onClick={() => setActiveTab('staff')}
                className="flex-1 px-4 py-2 rounded-md text-sm font-medium transition-all"
                style={{
                  backgroundColor: activeTab === 'staff' ? '#1E293B' : 'transparent',
                  color: activeTab === 'staff' ? '#F8FAFC' : '#94A3B8'
                }}
              >
                Staff Management
              </button>
              <button
                onClick={() => setActiveTab('waitlist')}
                className="flex-1 px-4 py-2 rounded-md text-sm font-medium transition-all"
                style={{
                  backgroundColor: activeTab === 'waitlist' ? '#1E293B' : 'transparent',
                  color: activeTab === 'waitlist' ? '#F8FAFC' : '#94A3B8'
                }}
              >
                Waitlist
              </button>
            </div>

            {/* Staff Management Content */}
            {activeTab === 'staff' && (
              <>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold flex items-center" style={{ color: '#F8FAFC' }}>
                    <Users className="w-5 h-5 mr-2" style={{ color: '#D4AA5A' }} />
                    Staff Management
                  </h3>
                  <Button
                    size="sm"
                    onClick={handleAddStaff}
                    style={{
                      background: 'linear-gradient(135deg, #D4AA5A 0%, #F4C430 100%)',
                      color: '#0B0F12'
                    }}
                  >
                    <UserPlus className="w-4 h-4 mr-1" />
                    Add Staff
                  </Button>
                </div>
                <div className="space-y-3">
                  {staff.length === 0 ? (
                    <div className="text-center py-4" style={{ color: '#94A3B8' }}>
                      <p>No staff members found</p>
                    </div>
                  ) : (
                    staff.map((staffMember) => (
                      <div key={staffMember.id} className="flex items-center justify-between p-4 rounded-lg" style={{ backgroundColor: '#0B0F12' }}>
                        <div className="flex items-center space-x-3 flex-1">
                          <div className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0" style={{ backgroundColor: '#D4AA5A', color: '#0B0F12' }}>
                            <Users className="w-6 h-6" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold mb-1" style={{ color: '#F8FAFC' }}>{staffMember.full_name}</p>
                            <p className="text-xs mb-2" style={{ color: '#94A3B8' }}>{staffMember.email}</p>
                            <span className="inline-block px-2 py-1 rounded text-xs font-medium" style={{ backgroundColor: '#10B981', color: '#F8FAFC' }}>
                              {staffMember.role}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2 flex-shrink-0">
                          <span className="px-2 py-1 rounded text-xs font-medium" style={{ backgroundColor: staffMember.is_active ? '#10B981' : '#8A1A1A', color: '#F8FAFC' }}>
                            {staffMember.is_active ? 'Active' : 'Inactive'}
                          </span>
                          <button
                            className="p-2 rounded transition-colors"
                            style={{ 
                              backgroundColor: '#2A2A2A',
                              color: '#F8FAFC'
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = '#3A3A3A'
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = '#2A2A2A'
                            }}
                            onClick={() => handleEditStaff(staffMember.id)}
                            title="Edit Staff"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            className="p-2 rounded transition-colors"
                            style={{ 
                              backgroundColor: '#2A2A2A',
                              color: '#F8FAFC'
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = '#3A3A3A'
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = '#2A2A2A'
                            }}
                            onClick={() => handleDeleteStaff(staffMember.id)}
                            title="Delete Staff"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                  <Button
                    variant="ghost"
                    className="w-full mt-2"
                    onClick={() => router.push('/admin/staff')}
                    style={{ color: '#D4AA5A' }}
                  >
                    View All Staff
                  </Button>
                </div>
              </>
            )}

            {/* Waitlist Management Content */}
            {activeTab === 'waitlist' && (
              <>
                <div className="mb-4">
                  <h3 className="text-lg font-semibold flex items-center mb-2" style={{ color: '#F8FAFC' }}>
                    <Clock className="w-5 h-5 mr-2" style={{ color: '#D4AA5A' }} />
                    Waitlist Management
                  </h3>
                  <p className="text-sm mb-4" style={{ color: '#94A3B8' }}>Monitor and manage player queue for table assignments</p>
                  
                  {/* Search and Filter */}
                  <div className="flex items-center space-x-2 mb-4">
                    <div className="flex-1 relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4" style={{ color: '#94A3B8' }} />
                      <Input
                        placeholder="Search by player name, email, or phone..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10"
                        style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}
                      />
                    </div>
                    <button className="p-2 rounded" style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', borderWidth: '1px', color: '#F8FAFC' }}>
                      <Filter className="w-4 h-4" />
                    </button>
                    <Select defaultValue="all">
                      <SelectTrigger className="w-40" style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}>
                        <SelectValue placeholder="All Games" />
                      </SelectTrigger>
                      <SelectContent style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A' }}>
                        <SelectItem value="all">All Games</SelectItem>
                        <SelectItem value="texas">Texas Hold'em</SelectItem>
                        <SelectItem value="omaha">Pot Limit Omaha</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Status Statistics - Clickable Filters */}
                  <div className="grid grid-cols-4 gap-3 mb-4">
                    <button
                      onClick={() => setWaitlistFilter('all')}
                      className="flex items-center space-x-2 p-3 rounded-lg transition-all cursor-pointer text-left"
                      style={{ 
                        backgroundColor: waitlistFilter === 'all' ? '#1E3A8A' : '#0B0F12',
                        borderWidth: waitlistFilter === 'all' ? '2px' : '0px',
                        borderColor: '#3B82F6'
                      }}
                      onMouseEnter={(e) => {
                        if (waitlistFilter !== 'all') {
                          e.currentTarget.style.backgroundColor = '#1A1F2E'
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (waitlistFilter !== 'all') {
                          e.currentTarget.style.backgroundColor = '#0B0F12'
                        }
                      }}
                    >
                      <Users className="w-5 h-5" style={{ color: '#3B82F6' }} />
                      <div>
                        <p className="text-xs" style={{ color: '#94A3B8' }}>Total</p>
                        <p className="text-lg font-bold" style={{ color: '#F8FAFC' }}>({waitlist.length})</p>
                      </div>
                    </button>
                    <button
                      onClick={() => setWaitlistFilter('waiting')}
                      className="flex items-center space-x-2 p-3 rounded-lg transition-all cursor-pointer text-left"
                      style={{ 
                        backgroundColor: waitlistFilter === 'waiting' ? '#1E3A8A' : '#0B0F12',
                        borderWidth: waitlistFilter === 'waiting' ? '2px' : '0px',
                        borderColor: '#3B82F6'
                      }}
                      onMouseEnter={(e) => {
                        if (waitlistFilter !== 'waiting') {
                          e.currentTarget.style.backgroundColor = '#1A1F2E'
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (waitlistFilter !== 'waiting') {
                          e.currentTarget.style.backgroundColor = '#0B0F12'
                        }
                      }}
                    >
                      <Clock className="w-5 h-5" style={{ color: '#3B82F6' }} />
                      <div>
                        <p className="text-xs" style={{ color: '#94A3B8' }}>Waiting</p>
                        <p className="text-lg font-bold" style={{ color: '#F8FAFC' }}>({waitlist.filter(w => w.status === 'waiting').length})</p>
                      </div>
                    </button>
                    <button
                      onClick={() => setWaitlistFilter('seated')}
                      className="flex items-center space-x-2 p-3 rounded-lg transition-all cursor-pointer text-left"
                      style={{ 
                        backgroundColor: waitlistFilter === 'seated' ? '#1E3A8A' : '#0B0F12',
                        borderWidth: waitlistFilter === 'seated' ? '2px' : '0px',
                        borderColor: '#3B82F6'
                      }}
                      onMouseEnter={(e) => {
                        if (waitlistFilter !== 'seated') {
                          e.currentTarget.style.backgroundColor = '#1A1F2E'
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (waitlistFilter !== 'seated') {
                          e.currentTarget.style.backgroundColor = '#0B0F12'
                        }
                      }}
                    >
                      <CheckCircle2 className="w-5 h-5" style={{ color: '#3B82F6' }} />
                      <div>
                        <p className="text-xs" style={{ color: '#94A3B8' }}>Seated</p>
                        <p className="text-lg font-bold" style={{ color: '#F8FAFC' }}>({waitlist.filter(w => w.status === 'seated').length})</p>
                      </div>
                    </button>
                    <button
                      onClick={() => setWaitlistFilter('available')}
                      className="flex items-center space-x-2 p-3 rounded-lg transition-all cursor-pointer text-left"
                      style={{ 
                        backgroundColor: waitlistFilter === 'available' ? '#1E3A8A' : '#0B0F12',
                        borderWidth: waitlistFilter === 'available' ? '2px' : '0px',
                        borderColor: '#3B82F6'
                      }}
                      onMouseEnter={(e) => {
                        if (waitlistFilter !== 'available') {
                          e.currentTarget.style.backgroundColor = '#1A1F2E'
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (waitlistFilter !== 'available') {
                          e.currentTarget.style.backgroundColor = '#0B0F12'
                        }
                      }}
                    >
                      <UserPlus className="w-5 h-5" style={{ color: '#3B82F6' }} />
                      <div>
                        <p className="text-xs" style={{ color: '#94A3B8' }}>Available</p>
                        <p className="text-lg font-bold" style={{ color: '#F8FAFC' }}>(10)</p>
                      </div>
                    </button>
                  </div>
                </div>

                {/* Player List */}
                <div className="space-y-3">
                  {filteredWaitlist.length === 0 ? (
                    <div className="text-center py-8" style={{ color: '#94A3B8' }}>
                      <p>No players found matching the current filter.</p>
                    </div>
                  ) : (
                    filteredWaitlist.map((player, index) => {
                      // Calculate the actual position in the original list
                      const originalIndex = waitlist.findIndex(p => p.id === player.id)
                      return (
                      <div key={player.id} className="p-4 rounded-lg" style={{ backgroundColor: '#0B0F12' }}>
                        <div className="flex items-start space-x-3">
                          <span className="px-3 py-2 rounded text-sm font-bold flex-shrink-0" style={{ backgroundColor: '#D4AA5A', color: '#0B0F12' }}>
                            #{originalIndex + 1}
                          </span>
                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <p className="text-base font-semibold mb-1" style={{ color: '#F8FAFC' }}>{player.player_name}</p>
                              <p className="text-sm mb-3" style={{ color: '#94A3B8' }}>({player.nickname})</p>
                            </div>
                            <button className="px-3 py-1 rounded flex items-center space-x-1" style={{ backgroundColor: '#2A2A2A', color: '#F8FAFC' }}>
                              <Clock className="w-4 h-4" />
                              <span className="text-sm">Waiting</span>
                            </button>
                          </div>
                          <div className="grid grid-cols-2 gap-4 mb-3">
                            <div className="space-y-2">
                              <p className="text-xs flex items-center" style={{ color: '#94A3B8' }}>
                                <span className="w-2 h-2 rounded-full mr-2" style={{ backgroundColor: '#3B82F6' }}></span>
                                Email: {player.email}
                              </p>
                              <p className="text-xs flex items-center" style={{ color: '#94A3B8' }}>
                                <span className="w-2 h-2 rounded-full mr-2" style={{ backgroundColor: '#10B981' }}></span>
                                Phone: {player.phone}
                              </p>
                              <p className="text-xs flex items-center" style={{ color: '#94A3B8' }}>
                                <span className="w-2 h-2 rounded-full mr-2" style={{ backgroundColor: '#8B5CF6' }}></span>
                                Game: {player.game_type}
                              </p>
                            </div>
                            <div className="space-y-2">
                              <p className="text-xs flex items-center" style={{ color: '#94A3B8' }}>
                                <span className="w-2 h-2 rounded-full mr-2" style={{ backgroundColor: '#D4AA5A' }}></span>
                                Buy-in: <span style={{ color: '#D4AA5A' }}>₹{player.buy_in_min.toLocaleString()}</span> - <span style={{ color: '#10B981' }}>₹{player.buy_in_max.toLocaleString()}</span>
                              </p>
                              <p className="text-xs flex items-center" style={{ color: '#94A3B8' }}>
                                <span className="w-2 h-2 rounded-full mr-2" style={{ backgroundColor: '#F97316' }}></span>
                                Session Time: {player.session_time}
                              </p>
                            </div>
                          </div>
                          <Button
                            size="sm"
                            onClick={() => handleAssignTable(player)}
                            className="w-full"
                            style={{
                              background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                              color: '#F8FAFC'
                            }}
                          >
                            <Table className="w-4 h-4 mr-2" />
                            Assign Table
                          </Button>
                        </div>
                      </div>
                    </div>
                    )
                    })
                  )}
                </div>
              </>
            )}
          </div>
        </Card>

        {/* Active Tables Overview - Full Width */}
        <DataTable
          title="Active Tables"
          icon={Table}
          columns={tableColumns}
          data={tables}
          actionButton={{
            label: 'View All',
            icon: Eye,
            onClick: () => router.push('/admin/tables')
          }}
          rowActions={(row) => (
            <div className="flex items-center space-x-1">
              <button 
                className="p-1 rounded transition-colors hover:bg-gray-700" 
                style={{ color: '#D4AA5A' }} 
                onClick={() => router.push(`/admin/tables`)}
                title="View Table"
              >
                <Eye className="w-4 h-4" />
              </button>
              <button 
                className="p-1 rounded transition-colors hover:bg-gray-700" 
                style={{ color: '#D4AA5A' }} 
                onClick={() => router.push(`/admin/tables`)}
                title="Edit Table"
              >
                <Edit className="w-4 h-4" />
              </button>
            </div>
          )}
        />

        {/* KYC Review */}
        <RequestCard
          title="KYC Review"
          icon={FileCheck}
          items={kycRequestItems}
          badgeCount={kycRequests.length}
        />

        {/* Recent Activity - Moved to Last */}
        <Card style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A', borderWidth: '2px' }}>
          <div className="p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center" style={{ color: '#F8FAFC' }}>
              <Activity className="w-5 h-5 mr-2" style={{ color: '#D4AA5A' }} />
              Recent Activity
            </h3>
            <div className="space-y-3">
              {recentActivity.length === 0 ? (
                <div className="text-center py-4" style={{ color: '#94A3B8' }}>
                  <p>No recent activity</p>
                </div>
              ) : (
                recentActivity.map((activity) => {
                const Icon = activity.icon
                return (
                  <div key={activity.id} className="flex items-start space-x-3 p-3 rounded-lg" style={{ backgroundColor: '#0B0F12' }}>
                    <div className="p-2 rounded-full" style={{ backgroundColor: '#2A2A2A' }}>
                      <Icon className="w-4 h-4" style={{ color: '#D4AA5A' }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium" style={{ color: '#F8FAFC' }}>{activity.message}</p>
                      <p className="text-xs" style={{ color: '#9CA3AF' }}>{activity.time}</p>
                    </div>
                  </div>
                )
              }))}
            </div>
          </div>
        </Card>
      </main>

      {/* Add Staff Dialog */}
      <Dialog open={showAddStaffDialog} onOpenChange={setShowAddStaffDialog}>
        <DialogContent className="bg-gray-800 border-gray-700 max-w-md">
          <DialogHeader>
            <DialogTitle style={{ color: '#F8FAFC' }}>Add New Staff Member</DialogTitle>
            <DialogDescription style={{ color: '#94A3B8' }}>
              Create a new staff member with role-based access to the system.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="fullName" style={{ color: '#F8FAFC' }}>Full Name</Label>
              <Input
                id="fullName"
                placeholder="Enter full name"
                value={staffForm.fullName}
                onChange={(e) => setStaffForm({ ...staffForm, fullName: e.target.value })}
                style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}
              />
            </div>
            <div>
              <Label htmlFor="email" style={{ color: '#F8FAFC' }}>Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter email address"
                value={staffForm.email}
                onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })}
                style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}
              />
            </div>
            <div>
              <Label htmlFor="phone" style={{ color: '#F8FAFC' }}>Phone Number</Label>
              <Input
                id="phone"
                placeholder="Enter phone number"
                value={staffForm.phone}
                onChange={(e) => setStaffForm({ ...staffForm, phone: e.target.value })}
                style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}
              />
            </div>
            <div>
              <Label htmlFor="role" style={{ color: '#F8FAFC' }}>Role</Label>
              <Select value={staffForm.role} onValueChange={(value) => setStaffForm({ ...staffForm, role: value })}>
                <SelectTrigger id="role" style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A' }}>
                  <SelectItem value="SUPER_ADMIN">Super Admin</SelectItem>
                  <SelectItem value="ADMIN">Admin</SelectItem>
                  <SelectItem value="MANAGER">Manager</SelectItem>
                  <SelectItem value="CASHIER">Cashier</SelectItem>
                  <SelectItem value="GRE">GRE</SelectItem>
                  <SelectItem value="HR">HR</SelectItem>
                  <SelectItem value="FNB">FNB</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="password" style={{ color: '#F8FAFC' }}>Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter password"
                value={staffForm.password}
                onChange={(e) => setStaffForm({ ...staffForm, password: e.target.value })}
                style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowAddStaffDialog(false)}
              style={{ borderColor: '#2A2A2A', color: '#F8FAFC' }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmitStaff}
              style={{
                background: 'linear-gradient(135deg, #D4AA5A 0%, #F4C430 100%)',
                color: '#0B0F12'
              }}
            >
              Create Staff Member
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Assign Table Dialog */}
      <Dialog open={showAssignTableDialog} onOpenChange={setShowAssignTableDialog}>
        <DialogContent className="bg-gray-800 border-gray-700 max-w-md">
          <DialogHeader>
            <DialogTitle style={{ color: '#F8FAFC' }}>Assign Player to Table</DialogTitle>
          </DialogHeader>
          {selectedPlayer && (
            <>
              <div className="py-4">
                {/* Player Info Card */}
                <Card className="mb-4 p-4" style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A' }}>
                  <p className="text-lg font-semibold mb-2" style={{ color: '#F8FAFC' }}>{selectedPlayer.player_name}</p>
                  <p className="text-sm mb-3" style={{ color: '#3B82F6' }}>Table waiting for: {selectedPlayer.table_waiting || 'quick table'}</p>
                  <div className="space-y-1 text-sm" style={{ color: '#94A3B8' }}>
                    <p>Game: {selectedPlayer.game_type}</p>
                    <p>Buy-in Range: ₹{selectedPlayer.buy_in_min.toLocaleString()} - ₹{selectedPlayer.buy_in_max.toLocaleString()}</p>
                    {selectedPlayer.preferred_seat && (
                      <p>Preferred seat: <span style={{ color: '#D4AA5A' }}>{selectedPlayer.preferred_seat}</span></p>
                    )}
                  </div>
                </Card>

                <div className="space-y-4">
                  <div>
                    <Label htmlFor="table" style={{ color: '#F8FAFC' }}>Table</Label>
                    <Select>
                      <SelectTrigger id="table" style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}>
                        <SelectValue placeholder="Select table" />
                      </SelectTrigger>
                      <SelectContent style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A' }}>
                        <SelectItem value="table1">Table 1</SelectItem>
                        <SelectItem value="table2">Table 2</SelectItem>
                        <SelectItem value="table3">Table 3</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="buyin" style={{ color: '#F8FAFC' }}>Buy-in Amount (₹)</Label>
                    <Input
                      id="buyin"
                      type="number"
                      defaultValue={selectedPlayer.buy_in_min}
                      style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}
                    />
                  </div>
                  <div>
                    <Label htmlFor="seat" style={{ color: '#F8FAFC' }}>Seat Number</Label>
                    <Select>
                      <SelectTrigger id="seat" style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}>
                        <SelectValue placeholder="Select seat" />
                      </SelectTrigger>
                      <SelectContent style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A' }}>
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(seat => (
                          <SelectItem key={seat} value={String(seat)}>{seat}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {selectedPlayer.preferred_seat && (
                      <p className="text-xs mt-1" style={{ color: '#D4AA5A' }}>Player's preferred seat: {selectedPlayer.preferred_seat}</p>
                    )}
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setShowAssignTableDialog(false)}
                  style={{ borderColor: '#2A2A2A', color: '#F8FAFC' }}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSubmitAssignTable}
                  style={{
                    backgroundColor: '#2A2A2A',
                    color: '#F8FAFC'
                  }}
                >
                  Assign Player
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default function AdminDashboard() {
  return (
    <ToastProvider>
      <AdminDashboardContent />
    </ToastProvider>
  )
}
