"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Table, Users, FileCheck, Activity, UserPlus, Plus, Trophy, Shuffle, BarChart3, Eye, Edit, X, XCircle, Trash2, Play, CreditCard, DollarSign, CheckCircle, AlertCircle, Calculator, Grid3x3, Clock, Download, User, TrendingUp } from "lucide-react"
import { DashboardHeader, StatCard, QuickActions, DataTable, RequestCard } from "@/components/dashboard"
import type { TableColumn } from "@/components/dashboard"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { DateTimePicker } from "@/components/ui/datetime-picker"
import { dashboardApi } from "@/lib/api"
import type { Table as TableType, User as UserType, TableSeat } from "@/types/dashboard"
import { useAuth } from "@/contexts/AuthContext"
import { ToastProvider, useToast } from "@/components/ui/toast"

// Helper function to convert cents to currency string
const formatCurrency = (cents: string): string => {
  const amount = Number(cents) / 100
  return `₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

// Helper function to get current players count from seat map
const getCurrentPlayersCount = (seatMap: TableSeat[] | null | undefined): number => {
  if (!seatMap || !Array.isArray(seatMap)) {
    return 0
  }
  return seatMap.filter(seat => seat?.status === 'OCCUPIED').length
}

function SuperAdminDashboardContent() {
  const { user } = useAuth()
  const router = useRouter()
  const { showToast } = useToast()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  // Modal states
  const [showAddStaff, setShowAddStaff] = useState(false)
  const [showAddDealer, setShowAddDealer] = useState(false)
  const [showAddTable, setShowAddTable] = useState(false)
  const [showTournament, setShowTournament] = useState(false)
  const [showAssignDealer, setShowAssignDealer] = useState(false)
  const [showRake, setShowRake] = useState(false)
  const [showEnhancedReports, setShowEnhancedReports] = useState(false)
  const [showCredit, setShowCredit] = useState(false)
  
  // Tournament form state
  const [enableBreaks, setEnableBreaks] = useState(true)
  const [allowRebuys, setAllowRebuys] = useState(false)
  const [satelliteTournament, setSatelliteTournament] = useState(false)
  
  // Form states
  const [tableForm, setTableForm] = useState({
    name: '',
    gameType: '',
    minBuyin: '1000',
    maxBuyin: '10000',
    smallBlind: '10',
    bigBlind: '20',
    maxPlayers: '9',
    callTime: '60',
    cashoutWindow: '15'
  })
  
  const [staffForm, setStaffForm] = useState({
    name: '',
    email: '',
    phone: '',
    role: '',
    password: ''
  })
  
  const [tournamentForm, setTournamentForm] = useState({
    name: '',
    gameType: '',
    tournamentType: '',
    description: '',
    buyin: '500',
    rake: '50',
    prizePool: '10000',
    startTime: '',
    regStart: '',
    regEnd: '',
    maxPlayers: '50',
    startingChips: '10000',
    levelDuration: '15',
    lateReg: '60'
  })
  
  // Loading states
  const [creatingTable, setCreatingTable] = useState(false)
  const [creatingStaff, setCreatingStaff] = useState(false)
  const [creatingTournament, setCreatingTournament] = useState(false)
  
  // Ensure only super_admin can access this dashboard
  useEffect(() => {
    if (user && user.role !== 'super_admin') {
      console.warn('[SuperAdminDashboard] User is not super_admin, redirecting...', user.role)
      // Redirect to their role-specific dashboard
      const rolePaths: Record<string, string> = {
        admin: "/admin/dashboard",
        manager: "/manager/dashboard",
        cashier: "/cashier/dashboard",
        gre: "/gre/dashboard",
        hr: "/hr/dashboard",
        fnb: "/fnb/dashboard"
      }
      const redirectPath = rolePaths[user.role] || "/admin/dashboard"
      router.push(redirectPath)
      return
    }
    
    // Debug: Log that we're in the Super Admin Dashboard
    console.log('[SuperAdminDashboard] Component mounted - This is the Super Admin Dashboard')
    console.log('[SuperAdminDashboard] Current user role:', user?.role)
    console.log('[SuperAdminDashboard] Current URL:', window.location.pathname)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user])
  const [stats, setStats] = useState({
    activeTables: 0,
    onlinePlayers: 0,
    pendingKyc: 0,
    dailyRevenue: 0
  })
  const [tables, setTables] = useState<TableType[]>([])
  const [staff, setStaff] = useState<UserType[]>([])
  const [tableSeatMaps, setTableSeatMaps] = useState<Record<string, TableSeat[]>>({})
  const [creditRequests, setCreditRequests] = useState<any[]>([])
  const [kycRequests, setKycRequests] = useState<any[]>([])
  const [rooms, setRooms] = useState<any[]>([])
  
  // Mock data for tournaments
  const [tournaments, setTournaments] = useState([
    {
      id: '1',
      name: 'Daily Tournament Test',
      buyIn: 100,
      game: "Texas Hold'em",
      players: 0,
      maxPlayers: 50,
      startTime: new Date('2025-07-19T11:45:27'),
      status: 'Scheduled'
    },
    {
      id: '2',
      name: 'Weekend Championship',
      buyIn: 1000,
      game: "Texas Hold'em",
      players: 0,
      maxPlayers: 200,
      startTime: new Date('2025-07-20T07:00:00'),
      status: 'Scheduled'
    }
  ])

  useEffect(() => {
    fetchDashboardData()
    // Fetch rooms for table creation
    dashboardApi.listRooms()
      .then(roomsData => {
        setRooms(Array.isArray(roomsData) ? roomsData : [])
      })
      .catch(err => {
        console.warn('Failed to fetch rooms:', err)
        setRooms([])
      })
    // Fetch tournaments
    dashboardApi.listTournaments()
      .then(tournamentsData => {
        if (Array.isArray(tournamentsData) && tournamentsData.length > 0) {
          setTournaments(tournamentsData.map((t: any) => ({
            id: t.id,
            name: t.name,
            buyIn: t.buy_in || t.buyIn || 0,
            game: t.game_type || t.game || "Texas Hold'em",
            players: t.current_players || t.players || 0,
            maxPlayers: t.max_players || t.maxPlayers || 50,
            startTime: new Date(t.start_time || t.startTime),
            status: t.status || 'Scheduled'
          })))
        }
      })
      .catch(err => {
        console.warn('Failed to fetch tournaments:', err)
        // Keep mock data if API fails
      })
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setError(null)

      // Use dashboard summary API for optimized loading
      const [summaryResult, tablesResult, staffResult, creditResult, kycResult] = await Promise.allSettled([
        dashboardApi.getDashboardSummary().catch(err => {
          console.warn('Failed to fetch dashboard summary:', err)
          return null
        }),
        dashboardApi.listTables().catch(err => {
          console.warn('Failed to fetch tables:', err)
          return []
        }),
        dashboardApi.listUsers({ active: true }).catch(err => {
          console.error('Failed to fetch staff:', err)
          console.error('Error details:', err.message)
          return []
        }),
        dashboardApi.listCreditRequests({ status: 'PENDING', limit: 50 }).catch(err => {
          console.warn('Failed to fetch credit requests:', err)
          return []
        }),
        dashboardApi.listKycRequests({ status: 'PENDING' }).catch(err => {
          console.warn('Failed to fetch KYC requests:', err)
          return []
        }),
      ])

      const summary = summaryResult.status === 'fulfilled' ? summaryResult.value : null
      const tablesData = tablesResult.status === 'fulfilled' ? tablesResult.value : []
      const staffData = staffResult.status === 'fulfilled' ? staffResult.value : []
      const creditData = creditResult.status === 'fulfilled' ? creditResult.value : []
      const kycData = kycResult.status === 'fulfilled' ? kycResult.value : []

      // Filter out non-staff users (only get staff roles)
      const staffRoles = ['SUPER_ADMIN', 'ADMIN', 'MANAGER', 'CASHIER', 'GRE', 'HR', 'FNB']
      console.log('Raw staff data from API:', staffData)
      console.log('Number of users fetched:', Array.isArray(staffData) ? staffData.length : 0)
      const staffUsers = Array.isArray(staffData) ? staffData.filter((user: any) => {
        const hasStaffRole = user?.roles?.some((role: string) => staffRoles.includes(role))
        if (!hasStaffRole && user) {
          console.log('User filtered out (not staff):', user.email, 'Roles:', user?.roles)
        }
        return hasStaffRole
      }) : []
      console.log('Filtered staff users:', staffUsers.length)

      // Get seat maps for all tables (for table details, not for counting - summary API provides count)
      const seatMapPromises = (Array.isArray(tablesData) ? tablesData : []).map((table: any) => 
        dashboardApi.getTableSeatMap(table.id)
          .then(seats => {
            const seatsArray = Array.isArray(seats) ? seats : []
            return { tableId: table.id, seats: seatsArray }
          })
          .catch(err => {
            console.warn(`Failed to fetch seat map for table ${table.id}:`, err)
            return { tableId: table.id, seats: [] }
          })
      )
      const seatMapResults = await Promise.all(seatMapPromises)
      const seatMaps: Record<string, TableSeat[]> = {}

      seatMapResults.forEach(({ tableId, seats }) => {
        const seatsArray = Array.isArray(seats) ? seats : []
        seatMaps[tableId] = seatsArray
      })

      // Use summary API data if available, otherwise calculate from individual APIs
      if (summary) {
        setStats({
          activeTables: summary.activeTables,
          onlinePlayers: summary.onlinePlayers,
          pendingKyc: summary.pendingKycRequests,
          dailyRevenue: Number(summary.dailyRevenue) / 100
        })
      } else {
        // Fallback: calculate from individual APIs
        const activeTables = Array.isArray(tablesData) ? tablesData.filter((table: any) => table.status === 'OPEN').length : 0
        let totalPlayers = 0
        seatMapResults.forEach(({ seats }) => {
          const seatsArray = Array.isArray(seats) ? seats : []
          totalPlayers += getCurrentPlayersCount(seatsArray)
        })
      setStats({
        activeTables,
        onlinePlayers: totalPlayers,
          pendingKyc: Array.isArray(kycData) ? kycData.length : 0,
          dailyRevenue: 0
        })
      }

      setTables(Array.isArray(tablesData) ? tablesData : [])
      setStaff(staffUsers)
      setTableSeatMaps(seatMaps)
      setCreditRequests(Array.isArray(creditData) ? creditData : [])
      setKycRequests(Array.isArray(kycData) ? kycData : [])
    } catch (err) {
      console.error('Dashboard fetch error:', err)
      setTables([])
      setStaff([])
      setTableSeatMaps({})
      setCreditRequests([])
      setKycRequests([])
      setStats({
        activeTables: 0,
        onlinePlayers: 0,
        pendingKyc: 0,
        dailyRevenue: 0
      })
    } finally {
      setLoading(false)
    }
  }

  const tableColumns: TableColumn[] = [
    { key: 'name', label: 'Table' },
    { key: 'gameType', label: 'Game' },
    { 
      key: 'stakes', 
      label: 'Stakes',
      render: (_, row) => row.stakes
    },
    {
      key: 'current_players',
      label: 'Players',
      render: (_, row) => {
        const seatMap = tableSeatMaps[row.id] || []
        const currentPlayers = getCurrentPlayersCount(seatMap)
        const maxPlayers = row.maxSeats
        const isFull = currentPlayers >= maxPlayers - 1
        const isHalf = currentPlayers >= maxPlayers / 2
        return (
          <span className="px-2 py-1 rounded-full text-xs" style={{
            backgroundColor: isFull ? '#10B981' : isHalf ? '#D4AA5A' : '#8A1A1A',
            color: isHalf && !isFull ? '#0B0F12' : '#F8FAFC'
          }}>
            {currentPlayers}/{maxPlayers}
          </span>
        )
      }
    },
    { 
      key: 'status', 
      label: 'Status',
      render: (status) => (
        <span className="px-2 py-1 rounded-full text-xs" style={{
          backgroundColor: status === 'OPEN' ? '#10B981' : '#8A1A1A',
          color: '#F8FAFC'
        }}>
          {status}
        </span>
      )
    }
  ]

  const staffColumns: TableColumn[] = [
    { 
      key: 'full_name', 
      label: 'Name',
      render: (_, row) => `${row.profile.firstName} ${row.profile.lastName}`.trim() || row.email
    },
    { key: 'email', label: 'Email' },
    {
      key: 'roles',
      label: 'Role',
      render: (roles) => {
        const role = roles?.[0] || 'UNKNOWN'
        const roleColors: Record<string, { bg: string; color: string }> = {
          'SUPER_ADMIN': { bg: '#D4AA5A', color: '#0B0F12' },
          'ADMIN': { bg: '#1E40AF', color: '#F8FAFC' },
          'MANAGER': { bg: '#136E4B', color: '#F8FAFC' },
          'CASHIER': { bg: '#10B981', color: '#F8FAFC' },
          'GRE': { bg: '#10B981', color: '#F8FAFC' },
          'HR': { bg: '#10B981', color: '#F8FAFC' },
          'FNB': { bg: '#10B981', color: '#F8FAFC' },
        }
        const colors = roleColors[role] || { bg: '#64748B', color: '#F8FAFC' }
        const roleDisplay = role.replace(/_/g, ' ').toLowerCase()
        return (
          <span className="px-2 py-1 rounded-full text-xs" style={{
            backgroundColor: colors.bg,
            color: colors.color
          }}>
            {roleDisplay}
          </span>
        )
      }
    },
    {
      key: 'isActive',
      label: 'Status',
      render: (isActive) => (
        <span className="px-2 py-1 rounded-full text-xs" style={{
          backgroundColor: isActive ? '#10B981' : '#8A1A1A',
          color: '#F8FAFC'
        }}>
          {isActive ? 'Active' : 'Inactive'}
        </span>
      )
    },
    {
      key: 'lastLogin',
      label: 'Last Login',
      render: (value, row: any) => {
        // Check if lastLogin exists, otherwise show 'Never'
        const lastLogin = row.lastLogin || row.lastLoginAt || row.last_login_at
        if (lastLogin) {
          return new Date(lastLogin).toLocaleString()
        }
        return <span style={{ color: '#94A3B8' }}>Never</span>
      }
    }
  ]

  // Handler functions for credit requests
  const handleApproveCredit = async (id: string) => {
    try {
      await dashboardApi.approveCreditRequest(id)
      // Refresh data
      const [creditData] = await Promise.allSettled([
        dashboardApi.listCreditRequests({ status: 'PENDING', limit: 50 })
      ])
      if (creditData.status === 'fulfilled') {
        setCreditRequests(creditData.value)
      }
      // Refresh summary for updated counts
      fetchDashboardData()
      showToast('success', 'Credit request approved successfully!')
    } catch (err: any) {
      console.error('Failed to approve credit request:', err)
      showToast('error', err.message || 'Failed to approve credit request')
    }
  }

  const handleRejectCredit = async (id: string) => {
    const reason = window.prompt('Enter rejection reason (optional):')
    if (reason === null) return // User cancelled
    
    try {
      await dashboardApi.rejectCreditRequest(id, reason || undefined)
      // Refresh data
      const [creditData] = await Promise.allSettled([
        dashboardApi.listCreditRequests({ status: 'PENDING', limit: 50 })
      ])
      if (creditData.status === 'fulfilled') {
        setCreditRequests(creditData.value)
      }
      // Refresh summary for updated counts
      fetchDashboardData()
      showToast('success', 'Credit request rejected successfully!')
    } catch (err: any) {
      console.error('Failed to reject credit request:', err)
      showToast('error', err.message || 'Failed to reject credit request')
    }
  }

  // Handler functions for KYC requests
  const handleApproveKyc = async (id: string) => {
    try {
      await dashboardApi.approveKycRequest(id)
      // Refresh data
      const [kycData] = await Promise.allSettled([
        dashboardApi.listKycRequests({ status: 'PENDING' })
      ])
      if (kycData.status === 'fulfilled') {
        setKycRequests(kycData.value)
      }
      // Refresh summary for updated counts
      fetchDashboardData()
      showToast('success', 'KYC request approved successfully!')
    } catch (err: any) {
      console.error('Failed to approve KYC request:', err)
      showToast('error', err.message || 'Failed to approve KYC request')
    }
  }

  const handleRejectKyc = async (id: string) => {
    const reason = window.prompt('Enter rejection reason (optional):')
    if (reason === null) return // User cancelled
    
    try {
      await dashboardApi.rejectKycRequest(id, reason || undefined)
      // Refresh data
      const [kycData] = await Promise.allSettled([
        dashboardApi.listKycRequests({ status: 'PENDING' })
      ])
      if (kycData.status === 'fulfilled') {
        setKycRequests(kycData.value)
      }
      // Refresh summary for updated counts
      fetchDashboardData()
      showToast('success', 'KYC request rejected successfully!')
    } catch (err: any) {
      console.error('Failed to reject KYC request:', err)
      showToast('error', err.message || 'Failed to reject KYC request')
    }
  }

  const handleViewKyc = async (id: string) => {
    try {
      const kyc = await dashboardApi.getKycRequest(id)
      // Open document URL in new window if available
      if (kyc.fileUrl) {
        window.open(kyc.fileUrl, '_blank')
      } else {
        showToast('warning', 'Document URL not available')
      }
    } catch (err: any) {
      console.error('Failed to fetch KYC details:', err)
      showToast('error', err.message || 'Failed to fetch KYC details')
    }
  }

  // Handler functions for delete operations
  const handleDeleteStaff = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this staff member?')) return
    
    try {
      await dashboardApi.deleteUser(id)
      // Refresh staff list
      const [staffData] = await Promise.allSettled([
        dashboardApi.listUsers({ active: true })
      ])
      if (staffData.status === 'fulfilled') {
        const staffRoles = ['SUPER_ADMIN', 'ADMIN', 'MANAGER', 'CASHIER', 'GRE', 'HR', 'FNB']
        const staffUsers = Array.isArray(staffData.value) ? staffData.value.filter((user: any) => 
          user?.roles?.some((role: string) => staffRoles.includes(role))
        ) : []
        setStaff(staffUsers)
      }
      showToast('success', 'Staff member deleted successfully!')
    } catch (err: any) {
      console.error('Failed to delete staff:', err)
      showToast('error', err.message || 'Failed to delete staff member')
    }
  }

  const handleDeleteTable = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this table?')) return
    
    try {
      await dashboardApi.deleteTable(id)
      // Refresh tables list
      const [tablesData] = await Promise.allSettled([
        dashboardApi.listTables()
      ])
      if (tablesData.status === 'fulfilled') {
        setTables(Array.isArray(tablesData.value) ? tablesData.value : [])
      }
      // Refresh summary
      fetchDashboardData()
      showToast('success', 'Table deleted successfully!')
    } catch (err: any) {
      console.error('Failed to delete table:', err)
      showToast('error', err.message || 'Failed to delete table')
    }
  }

  const handleOpenTable = async (id: string) => {
    try {
      await dashboardApi.openTable(id)
      // Refresh tables list
      fetchDashboardData()
    } catch (err: any) {
      console.error('Failed to open table:', err)
      showToast('error', err.message || 'Failed to open table')
    }
  }

  const handleCloseTable = async (id: string) => {
    try {
      await dashboardApi.closeTable(id)
      // Refresh tables list
      fetchDashboardData()
    } catch (err: any) {
      console.error('Failed to close table:', err)
      showToast('error', err.message || 'Failed to close table')
    }
  }

  const handleCreateTable = async () => {
    if (!tableForm.gameType || !tableForm.smallBlind || !tableForm.bigBlind || !tableForm.maxPlayers) {
      showToast('error', 'Please fill in all required fields')
      return
    }

    const maxSeats = Number(tableForm.maxPlayers)
    if (maxSeats < 2 || maxSeats > 10) {
      showToast('error', 'Maximum players must be between 2 and 10')
      return
    }

    if (rooms.length === 0) {
      showToast('error', 'No rooms available. Please create a room first or contact support.')
      return
    }

    setCreatingTable(true)
    try {
      // Format stakes as "smallBlind/bigBlind" string
      const stakes = `${tableForm.smallBlind}/${tableForm.bigBlind}`
      
      const tableData = {
        name: tableForm.name || undefined,
        roomId: rooms[0].id,
        gameType: tableForm.gameType,
        stakes: stakes,
        maxSeats: maxSeats,
      }

      await dashboardApi.createTable(tableData)
      setShowAddTable(false)
      // Reset form
      setTableForm({
        name: '',
        gameType: '',
        minBuyin: '1000',
        maxBuyin: '10000',
        smallBlind: '10',
        bigBlind: '20',
        maxPlayers: '9',
        callTime: '60',
        cashoutWindow: '15'
      })
      // Refresh tables list
      fetchDashboardData()
      showToast('success', 'Table created successfully!')
    } catch (err: any) {
      console.error('Failed to create table:', err)
      showToast('error', err.message || 'Failed to create table')
    } finally {
      setCreatingTable(false)
    }
  }

  const handleCreateStaff = async () => {
    if (!staffForm.name || !staffForm.email || !staffForm.role || !staffForm.password) {
      showToast('error', 'Please fill in all required fields')
      return
    }

    setCreatingStaff(true)
    try {
      // Map role values to API format
      const roleMap: Record<string, 'CASHIER' | 'GRE' | 'HR' | 'FNB' | 'MANAGER' | 'ADMIN'> = {
        'cashier': 'CASHIER',
        'gre': 'GRE',
        'hr': 'HR',
        'fnb': 'FNB',
        'manager': 'MANAGER',
        'admin': 'ADMIN'
      }

      const staffData = {
        fullName: staffForm.name,
        email: staffForm.email,
        password: staffForm.password,
        phone: staffForm.phone || undefined,
        role: roleMap[staffForm.role] || 'CASHIER',
        isActive: true
      }

      await dashboardApi.createUser(staffData)
      setShowAddStaff(false)
      // Reset form
      setStaffForm({
        name: '',
        email: '',
        phone: '',
        role: '',
        password: ''
      })
      // Refresh staff list
      fetchDashboardData()
      showToast('success', 'Staff member created successfully!')
    } catch (err: any) {
      console.error('Failed to create staff:', err)
      showToast('error', err.message || 'Failed to create staff member')
    } finally {
      setCreatingStaff(false)
    }
  }

  const handleCreateTournament = async () => {
    if (!tournamentForm.name || !tournamentForm.gameType || !tournamentForm.tournamentType || !tournamentForm.buyin || 
        !tournamentForm.rake || !tournamentForm.prizePool || !tournamentForm.startTime || !tournamentForm.regStart || 
        !tournamentForm.regEnd || !tournamentForm.maxPlayers || !tournamentForm.startingChips || 
        !tournamentForm.levelDuration || !tournamentForm.lateReg) {
      showToast('error', 'Please fill in all required fields')
      return
    }

    setCreatingTournament(true)
    try {
      // Convert datetime-local to ISO string
      const startTime = new Date(tournamentForm.startTime).toISOString()
      const regStart = new Date(tournamentForm.regStart).toISOString()
      const regEnd = new Date(tournamentForm.regEnd).toISOString()

      const tournamentData = {
        name: tournamentForm.name,
        tournament_type: tournamentForm.tournamentType,
        game_type: tournamentForm.gameType,
        buy_in: Number(tournamentForm.buyin),
        rake: Number(tournamentForm.rake),
        guaranteed_prize_pool: Number(tournamentForm.prizePool),
        max_players: Number(tournamentForm.maxPlayers),
        starting_chips: Number(tournamentForm.startingChips),
        level_duration: Number(tournamentForm.levelDuration),
        late_registration: Number(tournamentForm.lateReg),
        registration_start: regStart,
        registration_end: regEnd,
        start_time: startTime,
        description: tournamentForm.description || undefined,
        enable_breaks: enableBreaks,
        allow_rebuys: allowRebuys,
        satellite_tournament: satelliteTournament
      }

      await dashboardApi.createTournament(tournamentData)
      setShowTournament(false)
      // Reset form
      setTournamentForm({
        name: '',
        gameType: '',
        tournamentType: '',
        description: '',
        buyin: '500',
        rake: '50',
        prizePool: '10000',
        startTime: '',
        regStart: '',
        regEnd: '',
        maxPlayers: '50',
        startingChips: '10000',
        levelDuration: '15',
        lateReg: '60'
      })
      setEnableBreaks(true)
      setAllowRebuys(false)
      setSatelliteTournament(false)
      // Refresh tournaments list
      const [tournamentsData] = await Promise.allSettled([
        dashboardApi.listTournaments()
      ])
      if (tournamentsData.status === 'fulfilled' && Array.isArray(tournamentsData.value) && tournamentsData.value.length > 0) {
        setTournaments(tournamentsData.value.map((t: any) => ({
          id: t.id,
          name: t.name,
          buyIn: t.buy_in || t.buyIn || 0,
          game: t.game_type || t.game || "Texas Hold'em",
          players: t.current_players || t.players || 0,
          maxPlayers: t.max_players || t.maxPlayers || 50,
          startTime: new Date(t.start_time || t.startTime),
          status: t.status || 'Scheduled'
        })))
      }
      showToast('success', 'Tournament created successfully!')
    } catch (err: any) {
      console.error('Failed to create tournament:', err)
      showToast('error', err.message || 'Failed to create tournament')
    } finally {
      setCreatingTournament(false)
    }
  }

  if (loading) {
    return (
      <div className="w-full max-w-none overflow-x-hidden min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 animate-spin mx-auto mb-4 rounded-full" style={{ borderColor: '#D4AA5A', borderTopColor: 'transparent' }}></div>
          <p className="text-sm" style={{ color: '#94A3B8' }}>Loading dashboard...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="w-full max-w-none overflow-x-hidden min-h-screen">
        <DashboardHeader
          title="Super Admin Dashboard"
          description="Manage staff, tables, and system operations"
        />
        <main className="p-6">
          <div className="p-4 rounded-lg flex items-center gap-2" style={{ backgroundColor: '#8A1A1A', borderColor: '#B21C1C', borderWidth: '1px' }}>
            <AlertCircle className="w-5 h-5" style={{ color: '#F8FAFC' }} />
            <div>
              <p className="font-medium" style={{ color: '#F8FAFC' }}>Error loading dashboard</p>
              <p className="text-sm" style={{ color: '#F8FAFC' }}>{error}</p>
            </div>
            <button
              onClick={fetchDashboardData}
              className="ml-auto px-4 py-2 rounded transition-colors cursor-pointer"
              style={{ backgroundColor: '#B21C1C', color: '#F8FAFC', cursor: 'pointer' }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#DC2626'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#B21C1C'}
            >
              Retry
            </button>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="w-full max-w-none overflow-x-hidden min-h-screen">
      <DashboardHeader
        title="Super Admin Dashboard"
        description="Manage staff, tables, and system operations"
        notificationCount={kycRequests.length + creditRequests.length}
      />

      <main className="p-6 space-y-6">
        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Active Tables"
            value={stats.activeTables}
            description="Tables running"
            icon={Table}
            variant="gold"
          />
          <StatCard
            title="Online Players"
            value={stats.onlinePlayers}
            description="Currently active"
            icon={Users}
            variant="green"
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
            value={formatCurrency(String(stats.dailyRevenue * 100))}
            description="Today's earnings"
            icon={Activity}
            variant="green-bright"
          />
        </div>

        {/* Quick Actions */}
        <QuickActions
          actions={[
            { label: 'Add Staff', icon: UserPlus, variant: 'gold', onClick: () => setShowAddStaff(true) },
            { label: 'Add Dealer', icon: Users, variant: 'green', onClick: () => setShowAddDealer(true) },
            { label: 'New Table', icon: Plus, variant: 'green', onClick: () => setShowAddTable(true) },
            { label: 'Tournament', icon: Trophy, variant: 'gold', onClick: () => setShowTournament(true) },
            { label: 'Assign Dealer', icon: Shuffle, variant: 'green', onClick: () => setShowAssignDealer(true) },
            { label: 'Credit', icon: CreditCard, variant: 'gold', onClick: () => setShowCredit(true) },
            { label: 'Rake', icon: Calculator, variant: 'green', onClick: () => setShowRake(true) },
            { label: 'Enhanced Reports', icon: BarChart3, variant: 'gold', onClick: () => setShowEnhancedReports(true) },
          ]}
          columns={5}
        />

        {/* Active Tables Overview */}
        <DataTable
          title="Active Tables"
          icon={Table}
          columns={tableColumns}
          data={tables}
          actionButton={{
            label: 'Add Table',
            icon: Plus,
            onClick: () => setShowAddTable(true)
          }}
          rowActions={(row) => (
            <div className="flex items-center space-x-1">
              <button 
                className="p-1 rounded transition-all duration-300 cursor-pointer" 
                style={{ color: '#D4AA5A', cursor: 'pointer' }} 
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = '#C9A456'
                }} 
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = '#D4AA5A'
                }}
                onClick={() => console.log('View table', row.id)}
              >
                <Eye className="w-4 h-4" />
              </button>
              <button 
                className="p-1 rounded transition-all duration-300 cursor-pointer" 
                style={{ color: '#D4AA5A', cursor: 'pointer' }} 
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = '#C9A456'
                }} 
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = '#D4AA5A'
                }}
                onClick={() => console.log('Edit table', row.id)}
              >
                <Edit className="w-4 h-4" />
              </button>
              {row.status === 'CLOSED' && (
                <button 
                  className="p-1 rounded transition-all duration-300 cursor-pointer" 
                  style={{ color: '#10B981', cursor: 'pointer' }} 
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = '#136E4B'
                  }} 
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = '#10B981'
                  }}
                  onClick={() => handleOpenTable(row.id)}
                >
                  <Play className="w-4 h-4" />
                </button>
              )}
              {row.status === 'OPEN' && (
                <button 
                  className="p-1 rounded transition-all duration-300 cursor-pointer" 
                  style={{ color: '#D4AA5A', cursor: 'pointer' }} 
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = '#C9A456'
                  }} 
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = '#D4AA5A'
                  }}
                  onClick={() => handleCloseTable(row.id)}
                >
                  <XCircle className="w-4 h-4" />
                </button>
              )}
              <button 
                className="p-1 rounded transition-all duration-300 cursor-pointer" 
                style={{ color: '#DC2626', cursor: 'pointer' }} 
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = '#B21C1C'
                }} 
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = '#DC2626'
                }}
                onClick={() => handleDeleteTable(row.id)}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )}
        />

        {/* Credit Approvals and KYC Review in same row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Credit Approvals Section */}
              <RequestCard
            title="$ Credit Approvals"
                icon={DollarSign}
            items={creditRequests.map(request => ({
              id: request.id,
              title: request.playerName || 'Unknown',
              subtitle: request.email || '',
              metadata: `Created • ${new Date(request.createdAt).toLocaleString()}`,
              amount: request.amount, // Amount is in cents
              status: request.status,
              statusColor: 'red' as const,
              actions: [
                {
                  label: 'Approve',
                  icon: CheckCircle,
                  onClick: () => handleApproveCredit(request.id),
                  variant: 'green' as const
                },
                {
                  label: 'Reject',
                  icon: XCircle,
                  onClick: () => handleRejectCredit(request.id),
                  variant: 'red' as const
                }
              ]
            }))}
            badgeCount={creditRequests.length}
            emptyMessage="No pending credit approvals"
          />

          {/* KYC Review Section */}
              <RequestCard
                title="KYC Review"
                icon={FileCheck}
            items={kycRequests.map(kyc => ({
              id: kyc.id,
              title: kyc.user?.profile ? `${kyc.user.profile.firstName} ${kyc.user.profile.lastName}`.trim() : kyc.user?.email || 'Unknown',
              subtitle: kyc.user?.email || '',
              metadata: `${kyc.docType || 'Document'} • ${new Date(kyc.createdAt).toLocaleString()}`,
              status: kyc.status,
              statusColor: 'red' as const,
              actions: [
                {
                  label: 'Approve',
                  icon: CheckCircle,
                  onClick: () => handleApproveKyc(kyc.id),
                  variant: 'green' as const
                },
                {
                  label: 'Reject',
                  icon: XCircle,
                  onClick: () => handleRejectKyc(kyc.id),
                  variant: 'red' as const
                },
                {
                  label: 'View',
                  icon: Eye,
                  onClick: () => handleViewKyc(kyc.id),
                  variant: 'green' as const
                }
              ]
            }))}
            badgeCount={kycRequests.length}
            emptyMessage="No pending KYC reviews"
          />
          </div>

        {/* Tournament Management Section */}
        <Card style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A', borderWidth: '2px' }}>
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold flex items-center" style={{ color: '#F8FAFC' }}>
                <Trophy className="w-5 h-5 mr-2" style={{ color: '#D4AA5A' }} />
                Tournament Management
              </h3>
              <Button 
                className="transition-all duration-300 cursor-pointer" 
                style={{ 
                  background: 'linear-gradient(135deg, #B8944A 0%, #A8853F 100%)', 
                  color: '#0B0F12',
                  cursor: 'pointer'
                }} 
                onMouseEnter={(e) => { 
                  e.currentTarget.style.background = 'linear-gradient(135deg, #E5B96A 0%, #D4AA5A 100%)'
                }} 
                onMouseLeave={(e) => { 
                  e.currentTarget.style.background = 'linear-gradient(135deg, #B8944A 0%, #A8853F 100%)'
                }}
                onClick={() => router.push('/super-admin/tournaments')}
              >
                <Trophy className="w-4 h-4 mr-2" />
                Manage Tournaments
              </Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {tournaments.map((tournament) => (
                <div
                  key={tournament.id}
                  className="p-6 rounded-xl relative overflow-hidden"
                  style={{
                    background: tournament.id === '1' 
                      ? 'linear-gradient(135deg, #EC4899 0%, #8B5CF6 100%)'
                      : 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)'
                  }}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h4 className="text-xl font-bold mb-2" style={{ color: '#F8FAFC' }}>
                        {tournament.name}
                      </h4>
                      <div className="space-y-1 text-sm" style={{ color: '#F8FAFC', opacity: 0.9 }}>
                        <p>Buy-in: ₹{tournament.buyIn.toLocaleString()}</p>
                        <p>Game: {tournament.game}</p>
                        <p>Players: {tournament.players}/{tournament.maxPlayers}</p>
                        <p>Starts: {tournament.startTime.toLocaleString()}</p>
                      </div>
                    </div>
                    <span 
                      className="px-3 py-1 rounded-full text-xs font-semibold"
                      style={{ backgroundColor: '#1E40AF', color: '#F8FAFC' }}
                    >
                      {tournament.status}
                    </span>
                  </div>
                  <div className="mt-4">
                    <Button
                      size="sm"
                      className="w-full transition-all duration-300"
                      style={{
                        background: 'rgba(11, 15, 18, 0.3)',
                        color: '#F8FAFC',
                        borderColor: '#F8FAFC',
                        borderWidth: '1px'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'rgba(11, 15, 18, 0.5)'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'rgba(11, 15, 18, 0.3)'
                      }}
                      onClick={() => router.push('/super-admin/tournaments')}
                    >
                      <Eye className="w-4 h-4 mr-2" />
                      View/Edit in Tournament Management
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>

        {/* Staff Management Section */}
        <DataTable
          title="Staff Management"
          icon={Users}
          columns={staffColumns}
          data={staff}
          actionButton={{
            label: 'Add Staff Member',
            icon: UserPlus,
            onClick: () => setShowAddStaff(true)
          }}
          rowActions={(row) => (
            <div className="flex items-center space-x-1">
              <button 
                className="p-1 rounded transition-all duration-300 cursor-pointer" 
                style={{ color: '#D4AA5A', cursor: 'pointer' }} 
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = '#C9A456'
                }} 
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = '#D4AA5A'
                }}
                onClick={() => console.log('Edit staff', row.id)}
              >
                <Edit className="w-4 h-4" />
              </button>
              <button 
                className="p-1 rounded transition-all duration-300 cursor-pointer" 
                style={{ color: '#DC2626', cursor: 'pointer' }} 
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = '#B21C1C'
                }} 
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = '#DC2626'
                }}
                onClick={() => handleDeleteStaff(row.id)}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )}
        />

        {/* Add Staff Modal */}
        <Dialog open={showAddStaff} onOpenChange={setShowAddStaff}>
          <DialogContent className="max-w-md" style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A' }}>
            <DialogHeader>
              <DialogTitle style={{ color: '#F8FAFC' }}>Add New Staff Member</DialogTitle>
              <DialogDescription style={{ color: '#94A3B8' }}>
                Create a new staff member with role-based access to the system.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="staff-name" style={{ color: '#F8FAFC' }}>Full Name</Label>
                <Input 
                  id="staff-name" 
                  placeholder="Enter full name" 
                  value={staffForm.name}
                  onChange={(e) => setStaffForm({ ...staffForm, name: e.target.value })}
                  style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }} 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="staff-email" style={{ color: '#F8FAFC' }}>Email</Label>
                <Input 
                  id="staff-email" 
                  type="email" 
                  placeholder="Enter email address" 
                  value={staffForm.email}
                  onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })}
                  style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }} 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="staff-phone" style={{ color: '#F8FAFC' }}>Phone Number</Label>
                <Input 
                  id="staff-phone" 
                  type="tel" 
                  placeholder="Enter phone number" 
                  value={staffForm.phone}
                  onChange={(e) => setStaffForm({ ...staffForm, phone: e.target.value })}
                  style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }} 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="staff-role" style={{ color: '#F8FAFC' }}>Role</Label>
                <Select value={staffForm.role} onValueChange={(value) => setStaffForm({ ...staffForm, role: value })}>
                  <SelectTrigger id="staff-role" style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}>
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A' }}>
                    <SelectItem value="cashier">Cashier</SelectItem>
                    <SelectItem value="gre">GRE</SelectItem>
                    <SelectItem value="hr">HR</SelectItem>
                    <SelectItem value="fnb">FNB</SelectItem>
                    <SelectItem value="manager">Manager</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="staff-password" style={{ color: '#F8FAFC' }}>Password</Label>
                <Input 
                  id="staff-password" 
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
                onClick={() => setShowAddStaff(false)}
                style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}
              >
                Cancel
              </Button>
              <Button
                onClick={handleCreateStaff}
                disabled={creatingStaff}
                style={{ backgroundColor: '#D4AA5A', color: '#0B0F12' }}
              >
                {creatingStaff ? 'Creating...' : 'Create Staff Member'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Add Dealer Modal */}
        <Dialog open={showAddDealer} onOpenChange={setShowAddDealer}>
          <DialogContent className="max-w-md" style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A' }}>
            <DialogHeader>
              <DialogTitle style={{ color: '#F8FAFC' }}>Add New Dealer</DialogTitle>
              <DialogDescription style={{ color: '#94A3B8' }}>
                Add a new dealer to the system with their specialization and hourly rate.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="dealer-name" style={{ color: '#F8FAFC' }}>Full Name</Label>
                <Input id="dealer-name" placeholder="Enter dealer's full name" style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dealer-email" style={{ color: '#F8FAFC' }}>Email</Label>
                <Input id="dealer-email" type="email" placeholder="Enter email address" style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dealer-phone" style={{ color: '#F8FAFC' }}>Phone</Label>
                <Input id="dealer-phone" type="tel" placeholder="Enter phone number" style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dealer-specialization" style={{ color: '#F8FAFC' }}>Specialization</Label>
                <Select>
                  <SelectTrigger id="dealer-specialization" style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}>
                    <SelectValue placeholder="Select specialization" />
                  </SelectTrigger>
                  <SelectContent style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A' }}>
                    <SelectItem value="texas-holdem">Texas Hold'em</SelectItem>
                    <SelectItem value="omaha">Omaha</SelectItem>
                    <SelectItem value="pot-limit-omaha">Pot Limit Omaha</SelectItem>
                    <SelectItem value="seven-card-stud">Seven Card Stud</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="dealer-experience" style={{ color: '#F8FAFC' }}>Years of Experience</Label>
                <Input id="dealer-experience" type="number" placeholder="1" defaultValue="1" style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dealer-rate" style={{ color: '#F8FAFC' }}>Hourly Rate (₹)</Label>
                <Input id="dealer-rate" type="number" placeholder="500" defaultValue="500" style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }} />
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setShowAddDealer(false)}
                style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}
              >
                Cancel
              </Button>
              <Button
                onClick={() => {
                  console.log('Add dealer')
                  setShowAddDealer(false)
                }}
                style={{ backgroundColor: '#D4AA5A', color: '#0B0F12' }}
              >
                Add Dealer
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Add Table Modal */}
        <Dialog open={showAddTable} onOpenChange={setShowAddTable}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A' }}>
            <DialogHeader>
              <DialogTitle style={{ color: '#F8FAFC' }}>Add New Poker Table</DialogTitle>
              <DialogDescription style={{ color: '#94A3B8' }}>
                Create a new poker table with game configuration and stakes.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="table-name" style={{ color: '#F8FAFC' }}>Table Name</Label>
                <Input 
                  id="table-name" 
                  placeholder="Enter table name" 
                  value={tableForm.name}
                  onChange={(e) => setTableForm({ ...tableForm, name: e.target.value })}
                  style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }} 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="table-game-type" style={{ color: '#F8FAFC' }}>Game Type</Label>
                <Select value={tableForm.gameType} onValueChange={(value) => setTableForm({ ...tableForm, gameType: value })}>
                  <SelectTrigger id="table-game-type" style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}>
                    <SelectValue placeholder="Select game type" />
                  </SelectTrigger>
                  <SelectContent style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A' }}>
                    <SelectItem value="texas-holdem">Texas Hold'em</SelectItem>
                    <SelectItem value="omaha">Omaha</SelectItem>
                    <SelectItem value="pot-limit-omaha">Pot Limit Omaha</SelectItem>
                    <SelectItem value="seven-card-stud">Seven Card Stud</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="min-buyin" style={{ color: '#F8FAFC' }}>Min Buy-in (₹)</Label>
                  <Input 
                    id="min-buyin" 
                    type="number" 
                    placeholder="1000" 
                    value={tableForm.minBuyin}
                    onChange={(e) => setTableForm({ ...tableForm, minBuyin: e.target.value })}
                    style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }} 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="max-buyin" style={{ color: '#F8FAFC' }}>Max Buy-in (₹)</Label>
                  <Input 
                    id="max-buyin" 
                    type="number" 
                    placeholder="10000" 
                    value={tableForm.maxBuyin}
                    onChange={(e) => setTableForm({ ...tableForm, maxBuyin: e.target.value })}
                    style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }} 
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="small-blind" style={{ color: '#F8FAFC' }}>Small Blind (₹)</Label>
                  <Input 
                    id="small-blind" 
                    type="number" 
                    placeholder="10" 
                    value={tableForm.smallBlind}
                    onChange={(e) => setTableForm({ ...tableForm, smallBlind: e.target.value })}
                    style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }} 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="big-blind" style={{ color: '#F8FAFC' }}>Big Blind (₹)</Label>
                  <Input 
                    id="big-blind" 
                    type="number" 
                    placeholder="20" 
                    value={tableForm.bigBlind}
                    onChange={(e) => setTableForm({ ...tableForm, bigBlind: e.target.value })}
                    style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }} 
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="max-players" style={{ color: '#F8FAFC' }}>Maximum Players</Label>
                <Input 
                  id="max-players" 
                  type="number" 
                  placeholder="9" 
                  value={tableForm.maxPlayers}
                  onChange={(e) => setTableForm({ ...tableForm, maxPlayers: e.target.value })}
                  style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }} 
                />
              </div>
              <div className="space-y-4 pt-4 border-t" style={{ borderColor: '#2A2A2A' }}>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" style={{ color: '#D4AA5A' }} />
                  <h4 style={{ color: '#F8FAFC', fontWeight: 600 }}>Advanced Timing Controls</h4>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="min-play-time" style={{ color: '#F8FAFC' }}>Minimum Play Time (min)</Label>
                    <Input id="min-play-time" type="number" placeholder="30" defaultValue="30" style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="call-time" style={{ color: '#F8FAFC' }}>Call Time Duration (min)</Label>
                    <Input 
                      id="call-time" 
                      type="number" 
                      placeholder="60" 
                      value={tableForm.callTime}
                      onChange={(e) => setTableForm({ ...tableForm, callTime: e.target.value })}
                      style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }} 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cashout-window" style={{ color: '#F8FAFC' }}>Cash Out Window (min)</Label>
                    <Input 
                      id="cashout-window" 
                      type="number" 
                      placeholder="15" 
                      value={tableForm.cashoutWindow}
                      onChange={(e) => setTableForm({ ...tableForm, cashoutWindow: e.target.value })}
                      style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }} 
                    />
                  </div>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setShowAddTable(false)}
                style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}
              >
                Cancel
              </Button>
              <Button
                onClick={handleCreateTable}
                disabled={creatingTable}
                style={{ backgroundColor: '#D4AA5A', color: '#0B0F12' }}
              >
                {creatingTable ? 'Creating...' : 'Create Table'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Tournament Modal */}
        <Dialog open={showTournament} onOpenChange={setShowTournament}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto" style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A' }}>
            <DialogHeader>
              <DialogTitle style={{ color: '#F8FAFC' }}>Create New Tournament</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="tournament-name" style={{ color: '#F8FAFC' }}>Tournament Name</Label>
                <Input 
                  id="tournament-name" 
                  placeholder="Daily Poker Championship" 
                  value={tournamentForm.name}
                  onChange={(e) => setTournamentForm({ ...tournamentForm, name: e.target.value })}
                  style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }} 
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="tournament-game-type" style={{ color: '#F8FAFC' }}>Game Type</Label>
                  <Select value={tournamentForm.gameType} onValueChange={(value) => setTournamentForm({ ...tournamentForm, gameType: value })}>
                    <SelectTrigger id="tournament-game-type" style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}>
                      <SelectValue placeholder="Select game type" />
                    </SelectTrigger>
                    <SelectContent style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A' }}>
                      <SelectItem value="texas-holdem">Texas Hold'em</SelectItem>
                      <SelectItem value="omaha">Omaha</SelectItem>
                      <SelectItem value="pot-limit-omaha">Pot Limit Omaha</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tournament-type" style={{ color: '#F8FAFC' }}>Tournament Type</Label>
                  <Select value={tournamentForm.tournamentType} onValueChange={(value) => setTournamentForm({ ...tournamentForm, tournamentType: value })}>
                    <SelectTrigger id="tournament-type" style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A' }}>
                      <SelectItem value="freezeout">Freezeout</SelectItem>
                      <SelectItem value="rebuy">Rebuy</SelectItem>
                      <SelectItem value="turbo">Turbo</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="tournament-description" style={{ color: '#F8FAFC' }}>Description</Label>
                <Textarea 
                  id="tournament-description" 
                  placeholder="Tournament description..." 
                  value={tournamentForm.description}
                  onChange={(e) => setTournamentForm({ ...tournamentForm, description: e.target.value })}
                  style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }} 
                />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="tournament-buyin" style={{ color: '#F8FAFC' }}>Buy-in (₹)</Label>
                  <Input 
                    id="tournament-buyin" 
                    type="number" 
                    placeholder="500" 
                    value={tournamentForm.buyin}
                    onChange={(e) => setTournamentForm({ ...tournamentForm, buyin: e.target.value })}
                    style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }} 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tournament-rake" style={{ color: '#F8FAFC' }}>Rake (₹)</Label>
                  <Input 
                    id="tournament-rake" 
                    type="number" 
                    placeholder="50" 
                    value={tournamentForm.rake}
                    onChange={(e) => setTournamentForm({ ...tournamentForm, rake: e.target.value })}
                    style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }} 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tournament-prize-pool" style={{ color: '#F8FAFC' }}>Guaranteed Prize Pool (₹)</Label>
                  <Input 
                    id="tournament-prize-pool" 
                    type="number" 
                    placeholder="10000" 
                    value={tournamentForm.prizePool}
                    onChange={(e) => setTournamentForm({ ...tournamentForm, prizePool: e.target.value })}
                    style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }} 
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <DateTimePicker
                  id="tournament-start-time"
                  label="Start Time"
                  value={tournamentForm.startTime}
                  onChange={(value) => setTournamentForm({ ...tournamentForm, startTime: value })}
                  placeholder="Select start date and time"
                />
                <DateTimePicker
                  id="tournament-reg-start"
                  label="Registration Start"
                  value={tournamentForm.regStart}
                  onChange={(value) => setTournamentForm({ ...tournamentForm, regStart: value })}
                  placeholder="Select registration start"
                />
                <DateTimePicker
                  id="tournament-reg-end"
                  label="Registration End"
                  value={tournamentForm.regEnd}
                  onChange={(value) => setTournamentForm({ ...tournamentForm, regEnd: value })}
                  placeholder="Select registration end"
                />
              </div>
              <div className="grid grid-cols-4 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="tournament-max-players" style={{ color: '#F8FAFC' }}>Max Players</Label>
                  <Input 
                    id="tournament-max-players" 
                    type="number" 
                    placeholder="50" 
                    value={tournamentForm.maxPlayers}
                    onChange={(e) => setTournamentForm({ ...tournamentForm, maxPlayers: e.target.value })}
                    style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }} 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tournament-starting-chips" style={{ color: '#F8FAFC' }}>Starting Chips</Label>
                  <Input 
                    id="tournament-starting-chips" 
                    type="number" 
                    placeholder="10000" 
                    value={tournamentForm.startingChips}
                    onChange={(e) => setTournamentForm({ ...tournamentForm, startingChips: e.target.value })}
                    style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }} 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tournament-level-duration" style={{ color: '#F8FAFC' }}>Level Duration (min)</Label>
                  <Input 
                    id="tournament-level-duration" 
                    type="number" 
                    placeholder="15" 
                    value={tournamentForm.levelDuration}
                    onChange={(e) => setTournamentForm({ ...tournamentForm, levelDuration: e.target.value })}
                    style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }} 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tournament-late-reg" style={{ color: '#F8FAFC' }}>Late Reg (min)</Label>
                  <Input 
                    id="tournament-late-reg" 
                    type="number" 
                    placeholder="60" 
                    value={tournamentForm.lateReg}
                    onChange={(e) => setTournamentForm({ ...tournamentForm, lateReg: e.target.value })}
                    style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }} 
                  />
                </div>
              </div>
              <div className="space-y-4 pt-4 border-t" style={{ borderColor: '#2A2A2A' }}>
                <h4 style={{ color: '#F8FAFC', fontWeight: 600 }}>Advanced Options</h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="enable-breaks" style={{ color: '#F8FAFC', cursor: 'pointer' }} onClick={() => setEnableBreaks(!enableBreaks)}>Enable Breaks</Label>
                    <button
                      id="enable-breaks"
                      type="button"
                      role="switch"
                      aria-checked={enableBreaks}
                      className="w-12 h-6 rounded-full relative transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800"
                      onFocus={(e) => e.currentTarget.style.boxShadow = '0 0 0 2px rgba(212, 170, 90, 0.5)'}
                      onBlur={(e) => e.currentTarget.style.boxShadow = ''}
                      style={{ 
                        backgroundColor: enableBreaks ? '#D4AA5A' : '#64748B',
                        cursor: 'pointer'
                      }}
                      onClick={(e) => {
                        e.preventDefault()
                        setEnableBreaks(!enableBreaks)
                      }}
                    >
                      <span 
                        className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-md transition-all duration-300"
                        style={{ transform: enableBreaks ? 'translateX(24px)' : 'translateX(0px)' }}
                      ></span>
                    </button>
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="allow-rebuys" style={{ color: '#F8FAFC', cursor: 'pointer' }} onClick={() => setAllowRebuys(!allowRebuys)}>Allow Rebuys</Label>
                    <button
                      id="allow-rebuys"
                      type="button"
                      role="switch"
                      aria-checked={allowRebuys}
                      className="w-12 h-6 rounded-full relative transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800"
                      onFocus={(e) => e.currentTarget.style.boxShadow = '0 0 0 2px rgba(212, 170, 90, 0.5)'}
                      onBlur={(e) => e.currentTarget.style.boxShadow = ''}
                      style={{ 
                        backgroundColor: allowRebuys ? '#D4AA5A' : '#64748B',
                        cursor: 'pointer'
                      }}
                      onClick={(e) => {
                        e.preventDefault()
                        setAllowRebuys(!allowRebuys)
                      }}
                    >
                      <span 
                        className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-md transition-all duration-300"
                        style={{ transform: allowRebuys ? 'translateX(24px)' : 'translateX(0px)' }}
                      ></span>
                    </button>
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="satellite" style={{ color: '#F8FAFC', cursor: 'pointer' }} onClick={() => setSatelliteTournament(!satelliteTournament)}>Satellite Tournament</Label>
                    <button
                      id="satellite"
                      type="button"
                      role="switch"
                      aria-checked={satelliteTournament}
                      className="w-12 h-6 rounded-full relative transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800"
                      onFocus={(e) => e.currentTarget.style.boxShadow = '0 0 0 2px rgba(212, 170, 90, 0.5)'}
                      onBlur={(e) => e.currentTarget.style.boxShadow = ''}
                      style={{ 
                        backgroundColor: satelliteTournament ? '#D4AA5A' : '#64748B',
                        cursor: 'pointer'
                      }}
                      onClick={(e) => {
                        e.preventDefault()
                        setSatelliteTournament(!satelliteTournament)
                      }}
                    >
                      <span 
                        className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-md transition-all duration-300"
                        style={{ transform: satelliteTournament ? 'translateX(24px)' : 'translateX(0px)' }}
                      ></span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setShowTournament(false)}
                style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}
              >
                Cancel
              </Button>
              <Button
                onClick={handleCreateTournament}
                disabled={creatingTournament}
                style={{ background: 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)', color: '#F8FAFC' }}
              >
                {creatingTournament ? 'Creating...' : 'Create Tournament'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Assign Dealer Modal */}
        <Dialog open={showAssignDealer} onOpenChange={setShowAssignDealer}>
          <DialogContent className="max-w-md" style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A' }}>
            <DialogHeader>
              <DialogTitle style={{ color: '#F8FAFC' }}>Assign Dealer to Table</DialogTitle>
              <DialogDescription style={{ color: '#94A3B8' }}>
                Choose an available dealer and assign them to a table.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="select-dealer" style={{ color: '#F8FAFC', fontWeight: 600 }}>Select Dealer</Label>
                <Select>
                  <SelectTrigger id="select-dealer" style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}>
                    <SelectValue placeholder="Choose an available dealer" />
                  </SelectTrigger>
                  <SelectContent style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A' }}>
                    <SelectItem value="dealer1">John Doe</SelectItem>
                    <SelectItem value="dealer2">Jane Smith</SelectItem>
                    <SelectItem value="dealer3">Bob Johnson</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="select-table" style={{ color: '#F8FAFC', fontWeight: 600 }}>Select Table</Label>
                <Select>
                  <SelectTrigger id="select-table" style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}>
                    <SelectValue placeholder="Choose a table to assign" />
                  </SelectTrigger>
                  <SelectContent style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A' }}>
                    <SelectItem value="table1">Table 1</SelectItem>
                    <SelectItem value="table2">Table 2</SelectItem>
                    <SelectItem value="table3">Table 3</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1 pt-2" style={{ color: '#94A3B8' }}>
                <p>Available Dealers: 20</p>
                <p>Available Tables: 3</p>
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setShowAssignDealer(false)}
                style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}
              >
                Cancel
              </Button>
              <Button
                onClick={() => {
                  console.log('Assign dealer')
                  setShowAssignDealer(false)
                }}
                style={{ backgroundColor: '#D4AA5A', color: '#0B0F12' }}
              >
                Assign Dealer
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Rake Dashboard Modal */}
        <Dialog open={showRake} onOpenChange={setShowRake}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto" style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A' }}>
            <DialogHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <DollarSign className="w-5 h-5" style={{ color: '#D4AA5A' }} />
                  <DialogTitle style={{ color: '#F8FAFC' }}>Daily Rake Dashboard</DialogTitle>
                </div>
              </div>
            </DialogHeader>
            <div className="space-y-6 py-4">
              {/* Summary Card */}
              <div className="p-6 rounded-xl" style={{ background: 'linear-gradient(135deg, #0F4D35 0%, #136E4B 100%)' }}>
                <div className="grid grid-cols-4 gap-4">
                  <div>
                    <p className="text-sm opacity-90" style={{ color: '#F8FAFC' }}>Today's Date</p>
                    <p className="text-xl font-bold" style={{ color: '#F8FAFC' }}>{new Date().toLocaleDateString()}</p>
                  </div>
                  <div>
                    <p className="text-sm opacity-90" style={{ color: '#F8FAFC' }}>Total Tables</p>
                    <p className="text-xl font-bold" style={{ color: '#F8FAFC' }}>0</p>
                  </div>
                  <div>
                    <p className="text-sm opacity-90" style={{ color: '#F8FAFC' }}>Total Entries</p>
                    <p className="text-xl font-bold" style={{ color: '#F8FAFC' }}>0</p>
                  </div>
                  <div>
                    <p className="text-sm opacity-90" style={{ color: '#F8FAFC' }}>Total Amount</p>
                    <p className="text-xl font-bold" style={{ color: '#F8FAFC' }}>₹0</p>
                  </div>
                </div>
              </div>
              
              {/* Table-wise Rake Breakdown */}
              <div className="p-6 rounded-xl" style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', borderWidth: '1px' }}>
                <div className="flex items-center gap-2 mb-4">
                  <Grid3x3 className="w-5 h-5" style={{ color: '#D4AA5A' }} />
                  <h3 className="text-lg font-semibold" style={{ color: '#F8FAFC' }}>Table-wise Rake Breakdown</h3>
                </div>
                <div className="text-center py-12">
                  <Grid3x3 className="w-16 h-16 mx-auto mb-4" style={{ color: '#64748B', opacity: 0.5 }} />
                  <p className="text-lg mb-2" style={{ color: '#94A3B8' }}>No rake entries found for today</p>
                  <p className="text-sm" style={{ color: '#64748B' }}>Tables will appear here once cashiers start adding rake</p>
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Enhanced Reports Modal */}
        <Dialog open={showEnhancedReports} onOpenChange={setShowEnhancedReports}>
          <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto" style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A' }}>
            <DialogHeader>
              <div className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5" style={{ color: '#D4AA5A' }} />
                <DialogTitle style={{ color: '#F8FAFC' }}>Enhanced Reports</DialogTitle>
              </div>
            </DialogHeader>
            <div className="space-y-6 py-4">
              {/* Cashier Reports & Analytics Section */}
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <BarChart3 className="w-4 h-4" style={{ color: '#D4AA5A' }} />
                  <h3 className="text-lg font-semibold" style={{ color: '#F8FAFC' }}>Cashier Reports & Analytics</h3>
                </div>
                <p className="text-sm" style={{ color: '#94A3B8' }}>
                  Generate comprehensive cashier reports with custom date ranges and export formats. Download detailed financial summaries, player transactions, and table session data.
                </p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <Button
                    className="justify-start"
                    style={{ background: 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)', color: '#F8FAFC' }}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Download Full Day Report
                  </Button>
                  <Button
                    className="justify-start"
                    style={{ background: 'linear-gradient(135deg, #1E40AF 0%, #3B82F6 100%)', color: '#F8FAFC' }}
                  >
                    <User className="w-4 h-4 mr-2" />
                    Individual Player Report
                  </Button>
                  <Button
                    className="justify-start"
                    style={{ background: 'linear-gradient(135deg, #0F4D35 0%, #136E4B 100%)', color: '#F8FAFC' }}
                  >
                    <Users className="w-4 h-4 mr-2" />
                    All Players Report
                  </Button>
                  <Button
                    className="justify-start"
                    variant="outline"
                    style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}
                  >
                    <Grid3x3 className="w-4 h-4 mr-2" />
                    Custom Reports
                  </Button>
                </div>
              </div>

              {/* Key Metrics */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-4 rounded-lg" style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', borderWidth: '1px' }}>
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm" style={{ color: '#94A3B8' }}>Total Revenue</p>
                    <div className="p-2 rounded" style={{ backgroundColor: '#10B981' }}>
                      <DollarSign className="w-4 h-4" style={{ color: '#F8FAFC' }} />
                    </div>
                  </div>
                  <p className="text-2xl font-bold" style={{ color: '#10B981' }}>₹2,53,000.00</p>
                </div>
                <div className="p-4 rounded-lg" style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', borderWidth: '1px' }}>
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm" style={{ color: '#94A3B8' }}>Active Players</p>
                    <div className="p-2 rounded" style={{ backgroundColor: '#1E40AF' }}>
                      <Users className="w-4 h-4" style={{ color: '#F8FAFC' }} />
                    </div>
                  </div>
                  <p className="text-2xl font-bold" style={{ color: '#3B82F6' }}>0</p>
                </div>
                <div className="p-4 rounded-lg" style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', borderWidth: '1px' }}>
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm" style={{ color: '#94A3B8' }}>Active Tables</p>
                    <div className="p-2 rounded" style={{ backgroundColor: '#D4AA5A' }}>
                      <Table className="w-4 h-4" style={{ color: '#0B0F12' }} />
                    </div>
                  </div>
                  <p className="text-2xl font-bold" style={{ color: '#D4AA5A' }}>0</p>
                </div>
                <div className="p-4 rounded-lg" style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', borderWidth: '1px' }}>
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm" style={{ color: '#94A3B8' }}>Total Transactions</p>
                    <div className="p-2 rounded" style={{ backgroundColor: '#8B5CF6' }}>
                      <TrendingUp className="w-4 h-4" style={{ color: '#F8FAFC' }} />
                    </div>
                  </div>
                  <p className="text-2xl font-bold" style={{ color: '#8B5CF6' }}>45</p>
                </div>
              </div>

              {/* Live Data Section */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-lg relative" style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', borderWidth: '1px' }}>
                  <div className="absolute top-2 right-2 w-2 h-2 rounded-full" style={{ backgroundColor: '#10B981' }}></div>
                  <p className="text-sm mb-1" style={{ color: '#94A3B8' }}>Today's Buy-ins</p>
                  <p className="text-xl font-bold" style={{ color: '#10B981' }}>₹2,53,000</p>
                  <p className="text-xs mt-1" style={{ color: '#64748B' }}>Buy-ins from wallet</p>
                </div>
                <div className="p-4 rounded-lg relative" style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', borderWidth: '1px' }}>
                  <div className="absolute top-2 right-2 w-2 h-2 rounded-full" style={{ backgroundColor: '#10B981' }}></div>
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-sm" style={{ color: '#94A3B8' }}>Active Players</p>
                    <TrendingUp className="w-4 h-4" style={{ color: '#3B82F6' }} />
                  </div>
                  <p className="text-xl font-bold" style={{ color: '#3B82F6' }}>0</p>
                </div>
                <div className="p-4 rounded-lg relative" style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', borderWidth: '1px' }}>
                  <div className="absolute top-2 right-2 w-2 h-2 rounded-full" style={{ backgroundColor: '#10B981' }}></div>
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-sm" style={{ color: '#94A3B8' }}>Active Tables</p>
                    <BarChart3 className="w-4 h-4" style={{ color: '#D4AA5A' }} />
                  </div>
                  <p className="text-xl font-bold" style={{ color: '#D4AA5A' }}>0 Tables</p>
                </div>
              </div>

              <div className="text-center pt-4 border-t" style={{ borderColor: '#2A2A2A' }}>
                <p className="text-xs" style={{ color: '#64748B' }}>
                  Last updated: {new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })} IST • Real-time nanosecond precision
                </p>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Credit Modal - Placeholder for now */}
        <Dialog open={showCredit} onOpenChange={setShowCredit}>
          <DialogContent className="max-w-md" style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A' }}>
            <DialogHeader>
              <DialogTitle style={{ color: '#F8FAFC' }}>Credit Management</DialogTitle>
              <DialogDescription style={{ color: '#94A3B8' }}>
                Manage player credits and transactions.
              </DialogDescription>
            </DialogHeader>
            <div className="py-4">
              <p style={{ color: '#94A3B8' }}>Credit management functionality coming soon...</p>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setShowCredit(false)}
                style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}
              >
                Close
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  )
}

export default function SuperAdminDashboard() {
  return (
    <ToastProvider>
      <SuperAdminDashboardContent />
    </ToastProvider>
  )
}
