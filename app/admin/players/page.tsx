"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Users, Search, Eye, Download, Mail, Calendar, TrendingUp, Wallet, Shield, BarChart3 } from "lucide-react"
import { dashboardApi } from "@/lib/api"
import { ToastProvider, useToast } from "@/components/ui/toast"

interface Player {
  id: string
  full_name: string
  email: string
  phone?: string
  kyc_status: 'verified' | 'pending' | 'rejected' | 'not_submitted'
  is_active: boolean
  balance: number
  credit_limit: number
  created_at: string
  last_login?: string
  game_requests?: number
  approved_requests?: number
}


function PlayersPageContent() {
  const { showToast } = useToast()
  const [players, setPlayers] = useState<Player[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [kycFilter, setKycFilter] = useState<string>('all')

  useEffect(() => {
    fetchPlayers()
  }, [])

  const fetchPlayers = async () => {
    setLoading(true)
    try {
      const users = await dashboardApi.listUsers({ role: 'PLAYER' })
      
      // Fetch accounts for each player to get balance and credit limit
      const playersWithAccounts = await Promise.all(
        users.map(async (user: any) => {
          let balance = 0
          let creditLimit = 0
          
          try {
            const accounts = await dashboardApi.getPlayerAccounts(user.id)
            const walletAccount = accounts.find(acc => acc.type === 'REAL')
            const creditAccount = accounts.find(acc => acc.type === 'CREDIT')
            
            balance = walletAccount ? Number(walletAccount.balanceCents) / 100 : 0
            creditLimit = creditAccount ? Number(creditAccount.balanceCents) / 100 : 0
          } catch (error) {
            console.warn(`Failed to fetch accounts for player ${user.id}:`, error)
          }

          // Determine KYC status
          const kycStatus = user.kycStatus || 
            (user.roles?.includes('PLAYER_VERIFIED') ? 'verified' : 'not_submitted')

          return {
            id: user.id,
            full_name: `${user.profile?.firstName || ''} ${user.profile?.lastName || ''}`.trim() || user.email,
            email: user.email,
            phone: user.phone,
            kyc_status: kycStatus,
            is_active: user.isActive !== false,
            balance,
            credit_limit: creditLimit,
            created_at: user.createdAt || new Date().toISOString(),
            last_login: user.lastLogin,
            game_requests: 0, // TODO: Get from API
            approved_requests: 0 // TODO: Get from API
          } as Player
        })
      )
      
      setPlayers(playersWithAccounts)
    } catch (error: any) {
      console.error('Failed to fetch players:', error)
      setPlayers([])
      if (!error.is404) {
        showToast('error', 'Failed to fetch players')
      }
    } finally {
      setLoading(false)
    }
  }

  const filteredPlayers = players.filter((player) => {
    // Search filter
    const matchesSearch = searchQuery === '' || 
      player.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      player.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (player.phone && player.phone.includes(searchQuery))

    // Status filter
    const matchesStatus = statusFilter === 'all' || 
      (statusFilter === 'active' && player.is_active) ||
      (statusFilter === 'inactive' && !player.is_active)

    // KYC filter
    const matchesKyc = kycFilter === 'all' || 
      kycFilter === player.kyc_status

    return matchesSearch && matchesStatus && matchesKyc
  })

  const getInitials = (name: string): string => {
    const parts = name.trim().split(/\s+/)
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
    }
    return name.substring(0, 2).toUpperCase()
  }

  const formatDate = (dateString: string): string => {
    try {
      const date = new Date(dateString)
      return date.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' })
    } catch {
      return dateString
    }
  }

  const handleViewProfile = (playerId: string) => {
    // TODO: Navigate to player profile page
    showToast('info', `Viewing profile for player ${playerId}`)
  }

  const handleDownloadKYC = async (playerId: string) => {
    try {
      // TODO: Implement KYC document download
      showToast('info', `Downloading KYC documents for player ${playerId}`)
    } catch (error: any) {
      showToast('error', error.message || 'Failed to download KYC documents')
    }
  }

  const handleExport = () => {
    // TODO: Implement export functionality
    showToast('info', 'Exporting player data...')
  }

  return (
    <div className="w-full max-w-none overflow-x-hidden min-h-screen" style={{ backgroundColor: '#0B0F12' }}>
      {/* Header */}
      <header className="px-6 py-4 border-b" style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A' }}>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Users className="w-6 h-6" style={{ color: '#D4AA5A' }} />
            <h1 className="text-2xl font-bold" style={{ color: '#F8FAFC' }}>Players Management</h1>
          </div>
          <div className="flex items-center space-x-4">
            <Button
              onClick={handleExport}
              style={{
                backgroundColor: '#3B82F6',
                color: '#F8FAFC'
              }}
            >
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
            <span className="text-sm" style={{ color: '#94A3B8' }}>
              {filteredPlayers.length} players
            </span>
          </div>
        </div>
      </header>

      <main className="p-6">
        {/* Search and Filters */}
        <div className="flex items-center space-x-3 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4" style={{ color: '#94A3B8' }} />
                  <Input
              placeholder="Search players by name, email, or phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
              style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}
                  />
                </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40" style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}>
              <SelectValue placeholder="All Status" />
            </SelectTrigger>
            <SelectContent style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A' }}>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>
          <Select value={kycFilter} onValueChange={setKycFilter}>
            <SelectTrigger className="w-40" style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}>
              <SelectValue placeholder="All KYC" />
            </SelectTrigger>
            <SelectContent style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A' }}>
              <SelectItem value="all">All KYC</SelectItem>
              <SelectItem value="verified">Verified</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
              <SelectItem value="not_submitted">Not Submitted</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Player List */}
        {loading ? (
          <div className="text-center py-8" style={{ color: '#94A3B8' }}>
            <p>Loading players...</p>
          </div>
        ) : filteredPlayers.length === 0 ? (
          <div className="text-center py-8" style={{ color: '#94A3B8' }}>
            <p>No players found matching the current filters.</p>
              </div>
        ) : (
          <div className="space-y-4">
            {filteredPlayers.map((player) => (
              <Card key={player.id} style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A', borderWidth: '2px' }}>
                <CardContent className="p-6">
                  <div className="flex items-start space-x-4">
                    {/* Avatar */}
                    <div 
                      className="w-16 h-16 rounded-full flex items-center justify-center flex-shrink-0 text-lg font-bold"
                      style={{ backgroundColor: '#3B82F6', color: '#F8FAFC' }}
                    >
                      {getInitials(player.full_name)}
            </div>

                    {/* Player Info */}
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-4">
                <div>
                          <h3 className="text-lg font-semibold mb-2" style={{ color: '#F8FAFC' }}>
                            {player.full_name}
                          </h3>
                          <div className="flex items-center space-x-2 mb-2">
                            <span 
                              className="px-2 py-1 rounded text-xs font-medium"
                              style={{ backgroundColor: '#10B981', color: '#F8FAFC' }}
                            >
                              Active
                            </span>
                            {player.kyc_status === 'verified' && (
                              <span 
                                className="px-2 py-1 rounded text-xs font-medium"
                                style={{ backgroundColor: '#10B981', color: '#F8FAFC' }}
                              >
                                Verified
                              </span>
                            )}
                          </div>
                          <div className="space-y-1 text-sm" style={{ color: '#94A3B8' }}>
                            <div className="flex items-center space-x-2">
                              <Mail className="w-4 h-4" />
                              <span>{player.email}</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Calendar className="w-4 h-4" />
                              <span>Joined: {formatDate(player.created_at)}</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <TrendingUp className="w-4 h-4" />
                              <span>Last Active: {player.last_login ? formatDate(player.last_login) : 'Never'}</span>
                            </div>
                          </div>
                </div>
              </div>

                      {/* Stats Cards */}
                      <div className="grid grid-cols-3 gap-3 mb-4">
                        <Card style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A' }}>
                          <CardContent className="p-3">
                            <div className="flex items-center space-x-2">
                              <Wallet className="w-4 h-4" style={{ color: '#D4AA5A' }} />
                <div>
                                <p className="text-xs" style={{ color: '#94A3B8' }}>Balance</p>
                                <p className="text-sm font-semibold" style={{ color: '#F8FAFC' }}>
                                  ₹{player.balance.toLocaleString('en-IN')}
                                </p>
                </div>
              </div>
            </CardContent>
          </Card>
                        <Card style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A' }}>
                          <CardContent className="p-3">
                            <div className="flex items-center space-x-2">
                              <Shield className="w-4 h-4" style={{ color: '#D4AA5A' }} />
                <div>
                                <p className="text-xs" style={{ color: '#94A3B8' }}>Credit Limit</p>
                                <p className="text-sm font-semibold" style={{ color: '#F8FAFC' }}>
                                  ₹{player.credit_limit.toLocaleString('en-IN')}
                                </p>
                </div>
              </div>
            </CardContent>
          </Card>
                        <Card style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A' }}>
                          <CardContent className="p-3">
                            <div className="flex items-center space-x-2">
                              <BarChart3 className="w-4 h-4" style={{ color: '#D4AA5A' }} />
                <div>
                                <p className="text-xs" style={{ color: '#94A3B8' }}>Game Requests</p>
                                <p className="text-sm font-semibold" style={{ color: '#F8FAFC' }}>
                                  {player.game_requests || 0} ({player.approved_requests || 0} approved)
                                </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

                      {/* Action Buttons */}
                      <div className="flex items-center space-x-2">
                        <Button
                          onClick={() => handleViewProfile(player.id)}
                          style={{
                            backgroundColor: '#3B82F6',
                            color: '#F8FAFC'
                          }}
                        >
                          <Eye className="w-4 h-4 mr-2" />
                          View Profile
                        </Button>
                        <Button
                          onClick={() => handleDownloadKYC(player.id)}
                          variant="outline"
                          style={{
                            borderColor: '#2A2A2A',
                            backgroundColor: '#0B0F12',
                            color: '#F8FAFC'
                          }}
                        >
                          <Download className="w-4 h-4 mr-2" />
                          Download KYC
                      </Button>
                      </div>
                    </div>
                  </div>
          </CardContent>
        </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

export default function PlayersPage() {
  return (
    <ToastProvider>
      <PlayersPageContent />
    </ToastProvider>
  )
}
