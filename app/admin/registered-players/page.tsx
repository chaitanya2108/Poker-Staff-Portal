"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { User, Search, Eye, FileText, Trash2, Download, CheckCircle, RotateCcw, Edit, Settings, TrendingUp } from "lucide-react"
import { dashboardApi } from "@/lib/api"
import { ToastProvider, useToast } from "@/components/ui/toast"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"

interface RegisteredPlayer {
  id: string
  full_name: string
  email: string
  username?: string
  phone?: string
  kyc_status: 'verified' | 'pending' | 'rejected' | 'not_submitted'
  is_active: boolean
  balance: number
  credit_limit: number
  created_at: string
}


function RegisteredPlayersPageContent() {
  const { showToast } = useToast()
  const [players, setPlayers] = useState<RegisteredPlayer[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [showDeactivateDialog, setShowDeactivateDialog] = useState(false)
  const [showViewPlayerDialog, setShowViewPlayerDialog] = useState(false)
  const [showViewKYCDialog, setShowViewKYCDialog] = useState(false)
  const [selectedPlayer, setSelectedPlayer] = useState<RegisteredPlayer | null>(null)
  const [activeTab, setActiveTab] = useState<'profile' | 'kyc' | 'activity' | 'settings'>('profile')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    fetchRegisteredPlayers()
  }, [])

  const fetchRegisteredPlayers = async () => {
    setLoading(true)
    try {
      const users = await dashboardApi.listUsers({ 
        role: 'PLAYER',
        kyc_status: 'verified'
      })
      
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

          return {
            id: user.id,
            full_name: `${user.profile?.firstName || ''} ${user.profile?.lastName || ''}`.trim() || user.email,
            email: user.email,
            username: user.username || user.email.split('@')[0],
            phone: user.phone,
            kyc_status: 'verified' as const,
            is_active: user.isActive !== false,
            balance,
            credit_limit: creditLimit,
            created_at: user.createdAt || new Date().toISOString()
          } as RegisteredPlayer
        })
      )
      
      setPlayers(playersWithAccounts)
    } catch (error: any) {
      console.error('Failed to fetch registered players:', error)
      setPlayers([])
      if (!error.is404) {
        showToast('error', 'Failed to fetch registered players')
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

    return matchesSearch && matchesStatus
  })

  const stats = {
    registered: players.length,
    active: players.filter(p => p.is_active).length,
    inactive: players.filter(p => !p.is_active).length,
    totalCredit: players.reduce((sum, p) => sum + p.credit_limit, 0)
  }

  const formatDate = (dateString: string): string => {
    try {
      const date = new Date(dateString)
      return date.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' })
    } catch {
      return dateString
    }
  }

  const handleViewPlayer = (player: RegisteredPlayer) => {
    setSelectedPlayer(player)
    setActiveTab('profile')
    setShowViewPlayerDialog(true)
  }

  const handleViewKYC = (player: RegisteredPlayer) => {
    setSelectedPlayer(player)
    setShowViewKYCDialog(true)
  }

  const handleDeactivate = (player: RegisteredPlayer) => {
    setSelectedPlayer(player)
    setShowDeactivateDialog(true)
  }

  const handleDeactivateConfirm = async () => {
    if (!selectedPlayer) return

    setSubmitting(true)
    try {
      await dashboardApi.updateUser(selectedPlayer.id, {
        isActive: false
      })
      showToast('success', 'Player deactivated successfully')
      setShowDeactivateDialog(false)
      fetchRegisteredPlayers()
    } catch (error: any) {
      console.error('Failed to deactivate player:', error)
      showToast('error', error.message || 'Failed to deactivate player')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeletePlayer = (player: RegisteredPlayer) => {
    setSelectedPlayer(player)
    setShowDeleteDialog(true)
  }

  const handleDeleteConfirm = async () => {
    if (!selectedPlayer) return

    setSubmitting(true)
    try {
      await dashboardApi.deleteUser(selectedPlayer.id)
      showToast('success', 'Player deleted successfully')
      setShowDeleteDialog(false)
      fetchRegisteredPlayers()
    } catch (error: any) {
      console.error('Failed to delete player:', error)
      showToast('error', error.message || 'Failed to delete player')
    } finally {
      setSubmitting(false)
    }
  }

  const handleExport = () => {
    // TODO: Implement export functionality
    showToast('info', 'Exporting registered players data...')
  }

  return (
    <div className="w-full max-w-none overflow-x-hidden min-h-screen" style={{ backgroundColor: '#0B0F12' }}>
      {/* Header */}
      <header className="px-6 py-4 border-b" style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A' }}>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <User className="w-6 h-6" style={{ color: '#D4AA5A' }} />
            <h1 className="text-2xl font-bold" style={{ color: '#F8FAFC' }}>Registered Players Management</h1>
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
        {/* Summary Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <Card style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A', borderWidth: '2px' }}>
            <CardContent className="p-6">
              <p className="text-3xl font-bold mb-1" style={{ color: '#F8FAFC' }}>{stats.registered}</p>
              <p className="text-sm" style={{ color: '#94A3B8' }}>Registered Players</p>
            </CardContent>
          </Card>
          <Card style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A', borderWidth: '2px' }}>
            <CardContent className="p-6">
              <p className="text-3xl font-bold mb-1" style={{ color: '#F8FAFC' }}>{stats.active}</p>
              <p className="text-sm" style={{ color: '#94A3B8' }}>Active Players</p>
            </CardContent>
          </Card>
          <Card style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A', borderWidth: '2px' }}>
            <CardContent className="p-6">
              <p className="text-3xl font-bold mb-1" style={{ color: '#F8FAFC' }}>{stats.inactive}</p>
              <p className="text-sm" style={{ color: '#94A3B8' }}>Inactive Players</p>
            </CardContent>
          </Card>
          <Card style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A', borderWidth: '2px' }}>
            <CardContent className="p-6">
              <p className="text-3xl font-bold mb-1" style={{ color: '#8B5CF6' }}>₹{stats.totalCredit.toLocaleString('en-IN')}</p>
              <p className="text-sm" style={{ color: '#94A3B8' }}>Total Credit</p>
            </CardContent>
          </Card>
        </div>

        {/* Search and Filter */}
        <div className="flex items-center space-x-3 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4" style={{ color: '#94A3B8' }} />
            <Input
              placeholder="Search by name, email, or phone..."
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
        </div>

        {/* Player List */}
        {loading ? (
          <div className="text-center py-8" style={{ color: '#94A3B8' }}>
            <p>Loading registered players...</p>
          </div>
        ) : filteredPlayers.length === 0 ? (
          <div className="text-center py-8" style={{ color: '#94A3B8' }}>
            <p>No registered players found matching the current filters.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredPlayers.map((player) => (
              <Card key={player.id} style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A', borderWidth: '2px' }}>
                <CardContent className="p-6">
                  <div className="flex items-start space-x-4">
                    {/* Person Icon */}
                    <div className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0" style={{ backgroundColor: '#2A2A2A' }}>
                      <User className="w-6 h-6" style={{ color: '#D4AA5A' }} />
                    </div>

                    {/* Player Info */}
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold mb-1" style={{ color: '#F8FAFC' }}>
                            {player.full_name}
                          </h3>
                          <p className="text-sm mb-1" style={{ color: '#94A3B8' }}>{player.email}</p>
                          <p className="text-sm mb-2" style={{ color: '#94A3B8' }}>{player.username || player.email.split('@')[0]}</p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="text-sm" style={{ color: '#94A3B8' }}>
                            Registered: {formatDate(player.created_at)}
                          </span>
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#10B981' }}></div>
                        </div>
                      </div>

                      {/* Details Grid */}
                      <div className="grid grid-cols-4 gap-4 mb-4">
                        <div>
                          <p className="text-sm mb-1" style={{ color: '#94A3B8' }}>KYC Status</p>
                          <div className="flex items-center space-x-1">
                            <CheckCircle className="w-4 h-4" style={{ color: '#10B981' }} />
                            <span 
                              className="px-2 py-1 rounded text-xs font-medium"
                              style={{ backgroundColor: '#10B981', color: '#F8FAFC' }}
                            >
                              Verified
                            </span>
                          </div>
                        </div>
                        <div>
                          <p className="text-sm mb-1" style={{ color: '#94A3B8' }}>Credit Limit</p>
                          <p className="font-semibold" style={{ color: '#F8FAFC' }}>
                            ₹{player.credit_limit.toLocaleString('en-IN')}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm mb-1" style={{ color: '#94A3B8' }}>Current Balance</p>
                          <p className="font-semibold" style={{ color: '#F8FAFC' }}>
                            ₹{player.balance.toLocaleString('en-IN')}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm mb-1" style={{ color: '#94A3B8' }}>Status</p>
                          <span className="font-semibold" style={{ color: '#10B981' }}>
                            {player.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="space-y-2">
                        <Button
                          onClick={() => handleDeactivate(player)}
                          className="w-full"
                          disabled={!player.is_active}
                          style={{
                            backgroundColor: player.is_active ? '#DC2626' : '#2A2A2A',
                            color: '#F8FAFC'
                          }}
                        >
                          <RotateCcw className="w-4 h-4 mr-2" />
                          Deactivate
                        </Button>
                        <div className="flex items-center space-x-2">
                          <Button
                            onClick={() => handleViewPlayer(player)}
                            variant="outline"
                            className="flex-1"
                            style={{
                              borderColor: '#2A2A2A',
                              backgroundColor: '#0B0F12',
                              color: '#F8FAFC'
                            }}
                          >
                            <Eye className="w-4 h-4 mr-2" />
                            View Player
                          </Button>
                          <Button
                            onClick={() => handleViewKYC(player)}
                            variant="outline"
                            className="flex-1"
                            style={{
                              borderColor: '#2A2A2A',
                              backgroundColor: '#0B0F12',
                              color: '#F8FAFC'
                            }}
                          >
                            <FileText className="w-4 h-4 mr-2" />
                            View KYC
                          </Button>
                          <Button
                            onClick={() => handleDeletePlayer(player)}
                            variant="outline"
                            className="flex-1"
                            style={{
                              borderColor: '#DC2626',
                              backgroundColor: '#0B0F12',
                              color: '#DC2626'
                            }}
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete Player
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>

      {/* Deactivate Confirmation Dialog */}
      <AlertDialog open={showDeactivateDialog} onOpenChange={setShowDeactivateDialog}>
        <AlertDialogContent className="bg-gray-800 border-gray-700">
          <AlertDialogHeader>
            <AlertDialogTitle style={{ color: '#DC2626' }}>Deactivate Player</AlertDialogTitle>
            <AlertDialogDescription style={{ color: '#94A3B8' }}>
              Are you sure you want to deactivate {selectedPlayer?.full_name || selectedPlayer?.email}? 
              The player will not be able to access their account until reactivated.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => setShowDeactivateDialog(false)}
              style={{ borderColor: '#2A2A2A', color: '#F8FAFC' }}
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeactivateConfirm}
              disabled={submitting}
              style={{ backgroundColor: '#DC2626', color: '#F8FAFC' }}
            >
              {submitting ? 'Deactivating...' : 'Deactivate'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent className="bg-gray-800 border-gray-700">
          <AlertDialogHeader>
            <AlertDialogTitle style={{ color: '#DC2626' }}>Delete Player</AlertDialogTitle>
            <AlertDialogDescription style={{ color: '#94A3B8' }}>
              Are you sure you want to delete {selectedPlayer?.full_name || selectedPlayer?.email}? 
              This action cannot be undone and will permanently remove the player's account.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => setShowDeleteDialog(false)}
              style={{ borderColor: '#2A2A2A', color: '#F8FAFC' }}
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              disabled={submitting}
              style={{ backgroundColor: '#DC2626', color: '#F8FAFC' }}
            >
              {submitting ? 'Deleting...' : 'Delete Player'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* View Player Dialog */}
      <Dialog open={showViewPlayerDialog} onOpenChange={setShowViewPlayerDialog}>
        <DialogContent className="bg-gray-800 border-gray-700 max-w-4xl max-h-[90vh] overflow-y-auto">
          {selectedPlayer && (
            <>
              {/* Header */}
              <div className="flex items-start justify-between mb-6">
                <div className="flex items-center space-x-4">
                  <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ backgroundColor: '#2A2A2A' }}>
                    <User className="w-8 h-8" style={{ color: '#D4AA5A' }} />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold" style={{ color: '#F8FAFC' }}>{selectedPlayer.full_name}</h2>
                    <p className="text-sm" style={{ color: '#94A3B8' }}>{selectedPlayer.email}</p>
                  </div>
                </div>
                {selectedPlayer.kyc_status === 'verified' && (
                  <span 
                    className="px-3 py-1 rounded-full text-sm font-medium flex items-center space-x-1"
                    style={{ backgroundColor: '#10B981', color: '#F8FAFC' }}
                  >
                    <CheckCircle className="w-4 h-4" />
                    <span>Verified</span>
                  </span>
                )}
              </div>

              {/* Tabs */}
              <div className="flex items-center space-x-1 mb-6" style={{ backgroundColor: '#0B0F12', padding: '4px', borderRadius: '8px' }}>
                <button
                  onClick={() => setActiveTab('profile')}
                  className="px-4 py-2 rounded-md text-sm font-medium transition-all"
                  style={{
                    backgroundColor: activeTab === 'profile' ? '#1E293B' : 'transparent',
                    color: activeTab === 'profile' ? '#F8FAFC' : '#94A3B8'
                  }}
                >
                  Profile
                </button>
                <button
                  onClick={() => setActiveTab('kyc')}
                  className="px-4 py-2 rounded-md text-sm font-medium transition-all"
                  style={{
                    backgroundColor: activeTab === 'kyc' ? '#1E293B' : 'transparent',
                    color: activeTab === 'kyc' ? '#F8FAFC' : '#94A3B8'
                  }}
                >
                  KYC Documents
                </button>
                <button
                  onClick={() => setActiveTab('activity')}
                  className="px-4 py-2 rounded-md text-sm font-medium transition-all flex items-center space-x-1"
                  style={{
                    backgroundColor: activeTab === 'activity' ? '#1E293B' : 'transparent',
                    color: activeTab === 'activity' ? '#F8FAFC' : '#94A3B8'
                  }}
                >
                  <TrendingUp className="w-4 h-4" />
                  <span>Activity</span>
                </button>
                <button
                  onClick={() => setActiveTab('settings')}
                  className="px-4 py-2 rounded-md text-sm font-medium transition-all flex items-center space-x-1"
                  style={{
                    backgroundColor: activeTab === 'settings' ? '#1E293B' : 'transparent',
                    color: activeTab === 'settings' ? '#F8FAFC' : '#94A3B8'
                  }}
                >
                  <Settings className="w-4 h-4" />
                  <span>Account Settings</span>
                </button>
              </div>

              {/* Tab Content */}
              {activeTab === 'profile' && (
                <div className="space-y-4">
                  {/* Personal Information */}
                  <Card style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A', borderWidth: '2px' }}>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold flex items-center" style={{ color: '#F8FAFC' }}>
                          <User className="w-5 h-5 mr-2" style={{ color: '#D4AA5A' }} />
                          Personal Information
                        </h3>
                        <Button
                          size="sm"
                          style={{
                            backgroundColor: '#3B82F6',
                            color: '#F8FAFC'
                          }}
                        >
                          <Edit className="w-4 h-4 mr-2" />
                          Edit Profile
                        </Button>
                      </div>
                      <div className="space-y-3">
                        <div>
                          <Label style={{ color: '#94A3B8' }}>Full Name</Label>
                          <p className="text-base" style={{ color: '#F8FAFC' }}>{selectedPlayer.full_name}</p>
                        </div>
                        <div>
                          <Label style={{ color: '#94A3B8' }}>Phone</Label>
                          <p className="text-base" style={{ color: '#F8FAFC' }}>{selectedPlayer.phone || selectedPlayer.username || 'N/A'}</p>
                        </div>
                        <div>
                          <Label style={{ color: '#94A3B8' }}>Email</Label>
                          <p className="text-base" style={{ color: '#F8FAFC' }}>{selectedPlayer.email}</p>
                        </div>
                        <div>
                          <Label style={{ color: '#94A3B8' }}>Balance</Label>
                          <p className="text-base font-semibold" style={{ color: '#10B981' }}>
                            ₹{selectedPlayer.balance.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Account Settings */}
                  <Card style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A', borderWidth: '2px' }}>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold flex items-center" style={{ color: '#F8FAFC' }}>
                          <Settings className="w-5 h-5 mr-2" style={{ color: '#D4AA5A' }} />
                          Account Settings
                        </h3>
                        <Button
                          size="sm"
                          variant="outline"
                          style={{
                            borderColor: '#8B5CF6',
                            backgroundColor: '#0B0F12',
                            color: '#8B5CF6'
                          }}
                        >
                          <Settings className="w-4 h-4 mr-2" />
                          Settings
                        </Button>
                      </div>
                      <div className="space-y-3">
                        <div>
                          <Label style={{ color: '#94A3B8' }}>KYC Status</Label>
                          <div className="flex items-center space-x-1 mt-1">
                            <CheckCircle className="w-4 h-4" style={{ color: '#10B981' }} />
                            <span 
                              className="px-2 py-1 rounded text-sm font-medium"
                              style={{ backgroundColor: '#10B981', color: '#F8FAFC' }}
                            >
                              Verified
                            </span>
                          </div>
                        </div>
                        <div>
                          <Label style={{ color: '#94A3B8' }}>Account Status</Label>
                          <span 
                            className="inline-block px-2 py-1 rounded text-sm font-medium mt-1"
                            style={{ backgroundColor: '#10B981', color: '#F8FAFC' }}
                          >
                            {selectedPlayer.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}

              {activeTab === 'kyc' && (
                <div className="text-center py-8" style={{ color: '#94A3B8' }}>
                  <p>KYC Documents will be displayed here</p>
                </div>
              )}

              {activeTab === 'activity' && (
                <div className="text-center py-8" style={{ color: '#94A3B8' }}>
                  <p>Player activity will be displayed here</p>
                </div>
              )}

              {activeTab === 'settings' && (
                <div className="text-center py-8" style={{ color: '#94A3B8' }}>
                  <p>Account settings will be displayed here</p>
                </div>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* View KYC Dialog */}
      <Dialog open={showViewKYCDialog} onOpenChange={setShowViewKYCDialog}>
        <DialogContent className="bg-gray-800 border-gray-700 max-w-4xl max-h-[90vh] overflow-y-auto">
          {selectedPlayer && (
            <>
              <DialogHeader>
                <DialogTitle style={{ color: '#F8FAFC' }}>KYC Documents</DialogTitle>
                <p className="text-sm mt-1" style={{ color: '#94A3B8' }}>
                  KYC documents for {selectedPlayer.full_name}
                </p>
              </DialogHeader>

              <div className="space-y-4">
                <Card style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A', borderWidth: '2px' }}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-2">
                        <CheckCircle className="w-5 h-5" style={{ color: '#10B981' }} />
                        <span className="font-semibold" style={{ color: '#F8FAFC' }}>KYC Status: Verified</span>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div>
                        <Label style={{ color: '#94A3B8' }}>Identity Document</Label>
                        <p className="text-sm mt-1" style={{ color: '#F8FAFC' }}>Document will be displayed here</p>
                      </div>
                      <div>
                        <Label style={{ color: '#94A3B8' }}>Address Proof</Label>
                        <p className="text-sm mt-1" style={{ color: '#F8FAFC' }}>Document will be displayed here</p>
                      </div>
                      <div>
                        <Label style={{ color: '#94A3B8' }}>Additional Documents</Label>
                        <p className="text-sm mt-1" style={{ color: '#F8FAFC' }}>Additional documents will be displayed here</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default function RegisteredPlayersPage() {
  return (
    <ToastProvider>
      <RegisteredPlayersPageContent />
    </ToastProvider>
  )
}
