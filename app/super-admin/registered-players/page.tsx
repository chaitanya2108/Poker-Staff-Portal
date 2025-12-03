"use client"

import { useState, useEffect } from "react"
import { Crown, Search, Eye, FileCheck, Download, CreditCard, Trash2, User, Clock, CheckCircle } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { dashboardApi } from "@/lib/api"
import { ToastProvider, useToast } from "@/components/ui/toast"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { Input as NumberInput } from "@/components/ui/input"

// Mock data for registered players (KYC verified only)
const mockRegisteredPlayers = [
  { id: '1', full_name: 'test test', email: 'test@glas.com', username: 'test', kyc_status: 'verified', is_active: true, balance: 0, credit_limit: 0, created_at: '2025-11-06', credit_enabled: false },
  { id: '2', full_name: 'Itshak Cahttopadhyay', email: 'icxy29@gmail.com', username: 'GGshak', kyc_status: 'verified', is_active: true, balance: 0, credit_limit: 0, created_at: '2025-09-14', credit_enabled: false },
]

interface RegisteredPlayer {
  id: string
  full_name?: string
  fullName?: string
  email: string
  username?: string
  phone?: string
  kyc_status?: 'verified' | 'pending' | 'rejected' | 'not_submitted'
  is_active?: boolean
  balance?: number
  credit_limit?: number
  created_at?: string
  createdAt?: string
  credit_enabled?: boolean
}

function RegisteredPlayersPageContent() {
  const { showToast } = useToast()
  const [players, setPlayers] = useState<RegisteredPlayer[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [showViewDialog, setShowViewDialog] = useState(false)
  const [showKycDialog, setShowKycDialog] = useState(false)
  const [showCreditDialog, setShowCreditDialog] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [selectedPlayer, setSelectedPlayer] = useState<RegisteredPlayer | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [creditForm, setCreditForm] = useState({
    creditLimit: '0',
    enabled: false
  })

  useEffect(() => {
    fetchRegisteredPlayers()
  }, [])

  const fetchRegisteredPlayers = async () => {
    setLoading(true)
    try {
      const verifiedPlayers = mockRegisteredPlayers.filter(p => p.kyc_status === 'verified')
      setPlayers(verifiedPlayers)
    } catch (error: any) {
      console.error('Failed to fetch registered players:', error)
      setPlayers(mockRegisteredPlayers.filter(p => p.kyc_status === 'verified'))
      showToast('error', 'Using mock data - API unavailable')
    } finally {
      setLoading(false)
    }
  }

  const handleViewPlayer = (player: RegisteredPlayer) => {
    setSelectedPlayer(player)
    setShowViewDialog(true)
  }

  const handleViewKyc = async (player: RegisteredPlayer) => {
    setSelectedPlayer(player)
    setShowKycDialog(true)
  }

  const handleEnableCredit = (player: RegisteredPlayer) => {
    setSelectedPlayer(player)
    setCreditForm({
      creditLimit: String(player.credit_limit || 0),
      enabled: player.credit_enabled || false
    })
    setShowCreditDialog(true)
  }

  const handleDeletePlayer = (player: RegisteredPlayer) => {
    setSelectedPlayer(player)
    setShowDeleteDialog(true)
  }

  const handleCreditSubmit = async () => {
    if (!selectedPlayer) return

    setSubmitting(true)
    try {
      setPlayers(players.map(p => 
        p.id === selectedPlayer.id ? {
          ...p,
          credit_limit: Number(creditForm.creditLimit),
          credit_enabled: creditForm.enabled
        } : p
      ))
      showToast('success', 'Credit settings updated successfully')
      setShowCreditDialog(false)
    } catch (error: any) {
      console.error('Failed to update credit:', error)
      showToast('error', error.message || 'Failed to update credit settings')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteConfirm = async () => {
    if (!selectedPlayer) return

    setSubmitting(true)
    try {
      setPlayers(players.filter(p => p.id !== selectedPlayer.id))
      showToast('success', 'Player deleted successfully')
      setShowDeleteDialog(false)
    } catch (error: any) {
      console.error('Failed to delete player:', error)
      showToast('error', error.message || 'Failed to delete player')
    } finally {
      setSubmitting(false)
    }
  }

  const filteredPlayers = players.filter(player => {
    const matchesSearch = !searchQuery || 
      (player.full_name || player.fullName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      player.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (player.username || '').toLowerCase().includes(searchQuery.toLowerCase())
    
    const matchesStatus = statusFilter === 'all' || 
      (statusFilter === 'active' && player.is_active) ||
      (statusFilter === 'inactive' && !player.is_active)
    
    return matchesSearch && matchesStatus
  })

  const stats = {
    total: players.length,
    active: players.filter(p => p.is_active).length,
    inactive: players.filter(p => !p.is_active).length,
    totalCredit: players.reduce((sum, p) => sum + (p.credit_limit || 0), 0),
  }

  const formatDate = (dateString?: string): string => {
    if (!dateString) return 'N/A'
    try {
      const date = new Date(dateString)
      return date.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' })
    } catch {
      return dateString
    }
  }

  return (
    <div className="w-full max-w-none overflow-x-hidden min-h-screen bg-gray-900">
      {/* Header */}
      <header className="px-6 py-4" style={{ backgroundColor: '#13161B', borderBottomColor: '#2A2A2A', borderBottomWidth: '2px' }}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <Crown className="w-6 h-6" style={{ color: '#D4AA5A' }} />
            <h1 className="text-2xl font-bold" style={{ color: '#D4AA5A' }}>Registered Players Management</h1>
          </div>
          <div className="flex items-center space-x-4">
            <Button
              variant="outline"
              style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A', color: '#F8FAFC' }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#0B0F12'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#13161B'}
            >
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
            <span style={{ color: '#94A3B8' }}>{filteredPlayers.length} players</span>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4" style={{ color: '#94A3B8' }} />
            <Input
              placeholder="Search by name, email, or phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
              style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A', color: '#F8FAFC' }}
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full md:w-[150px]" style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A', color: '#F8FAFC' }}>
              <SelectValue placeholder="All Status" />
            </SelectTrigger>
            <SelectContent style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A' }}>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </header>

      <main className="p-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <Card style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A', borderWidth: '2px' }}>
            <CardContent className="p-6">
              <p className="text-3xl font-bold mb-1" style={{ color: '#F8FAFC' }}>{stats.total}</p>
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
              <p className="text-3xl font-bold mb-1" style={{ color: '#8B5CF6' }}>₹{stats.totalCredit.toLocaleString()}</p>
              <p className="text-sm" style={{ color: '#94A3B8' }}>Total Credit</p>
            </CardContent>
          </Card>
        </div>

        {/* Players List */}
        <div className="space-y-4">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-400"></div>
            </div>
          ) : filteredPlayers.length === 0 ? (
            <div className="text-center py-12" style={{ color: '#94A3B8' }}>
              No registered players found
            </div>
          ) : (
            filteredPlayers.map((player) => (
              <Card key={player.id} style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A', borderWidth: '2px' }}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    {/* Left: Player Info */}
                    <div className="flex items-start space-x-4 flex-1">
                      <User className="w-8 h-8" style={{ color: '#D4AA5A' }} />
                      <div>
                        <h3 className="font-semibold text-lg mb-1" style={{ color: '#F8FAFC' }}>
                          {player.full_name || player.fullName || 'N/A'}
                        </h3>
                        <p className="text-sm mb-1" style={{ color: '#94A3B8' }}>{player.email}</p>
                        {player.username && (
                          <p className="text-sm" style={{ color: '#94A3B8' }}>{player.username}</p>
                        )}
                      </div>
                    </div>

                    {/* Right: Registration Date */}
                    <div className="text-right">
                      <p className="text-sm" style={{ color: '#94A3B8' }}>
                        Registered: {formatDate(player.created_at)}
                      </p>
                      <div className="w-2 h-2 rounded-full bg-green-600 mt-2 ml-auto"></div>
                    </div>
                  </div>

                  {/* Details Grid */}
                  <div className="grid grid-cols-4 gap-4 mt-6 pt-6" style={{ borderTopColor: '#2A2A2A', borderTopWidth: '1px' }}>
                    <div>
                      <p className="text-sm mb-1" style={{ color: '#94A3B8' }}>KYC Status</p>
                      <div className="flex items-center space-x-1">
                        <CheckCircle className="w-4 h-4" style={{ color: '#10B981' }} />
                        <span className="font-semibold" style={{ color: '#F8FAFC' }}>Verified</span>
                      </div>
                    </div>
                    <div>
                      <p className="text-sm mb-1" style={{ color: '#94A3B8' }}>Credit Limit</p>
                      <p className="font-semibold" style={{ color: '#F8FAFC' }}>
                        ₹{(player.credit_limit || 0).toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm mb-1" style={{ color: '#94A3B8' }}>Current Balance</p>
                      <p className="font-semibold" style={{ color: '#F8FAFC' }}>
                        ₹{(player.balance || 0).toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm mb-1" style={{ color: '#94A3B8' }}>Status</p>
                      <Badge className={player.is_active ? 'bg-green-600 text-white' : 'bg-red-600 text-white'}>
                        {player.is_active ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="mt-6 pt-6" style={{ borderTopColor: '#2A2A2A', borderTopWidth: '1px' }}>
                    <div className="flex flex-col space-y-3">
                      <Button
                        className="bg-green-600 hover:bg-green-700 text-white w-full"
                        onClick={() => handleEnableCredit(player)}
                      >
                        <CreditCard className="w-4 h-4 mr-2" />
                        Enable Credit
                      </Button>
                      <div className="grid grid-cols-3 gap-2">
                        <Button
                          variant="outline"
                          className="bg-gray-700 border-gray-600 text-gray-200 hover:bg-gray-600"
                          onClick={() => handleViewPlayer(player)}
                        >
                          <Eye className="w-4 h-4 mr-2" />
                          View Player
                        </Button>
                        <Button
                          variant="outline"
                          className="bg-gray-700 border-gray-600 text-gray-200 hover:bg-gray-600"
                          onClick={() => handleViewKyc(player)}
                        >
                          <FileCheck className="w-4 h-4 mr-2" />
                          View KYC
                        </Button>
                        <Button
                          variant="outline"
                          className="bg-red-600 border-red-600 text-white hover:bg-red-700"
                          onClick={() => handleDeletePlayer(player)}
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          Delete Player
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </main>

      {/* View Player Dialog */}
      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent className="bg-gray-800 border-gray-700 text-white max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle style={{ color: '#D4AA5A' }}>
              Player Details - {selectedPlayer?.full_name || selectedPlayer?.fullName || selectedPlayer?.email}
            </DialogTitle>
            <DialogDescription style={{ color: '#94A3B8' }}>
              View player information and details
            </DialogDescription>
          </DialogHeader>
          {selectedPlayer && (
            <div className="space-y-6 py-4">
              <div>
                <h3 className="text-lg font-semibold mb-3" style={{ color: '#F8FAFC' }}>Basic Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm" style={{ color: '#94A3B8' }}>Name</p>
                    <p style={{ color: '#F8FAFC' }}>{selectedPlayer.full_name || selectedPlayer.fullName || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm" style={{ color: '#94A3B8' }}>Email</p>
                    <p style={{ color: '#F8FAFC' }}>{selectedPlayer.email}</p>
                  </div>
                  <div>
                    <p className="text-sm" style={{ color: '#94A3B8' }}>Username</p>
                    <p style={{ color: '#F8FAFC' }}>{selectedPlayer.username || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm" style={{ color: '#94A3B8' }}>KYC Status</p>
                    <Badge className="bg-green-600 text-white">Verified</Badge>
                  </div>
                  <div>
                    <p className="text-sm" style={{ color: '#94A3B8' }}>Current Balance</p>
                    <p style={{ color: '#F8FAFC' }}>₹{(selectedPlayer.balance || 0).toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-sm" style={{ color: '#94A3B8' }}>Credit Limit</p>
                    <p style={{ color: '#F8FAFC' }}>
                      ₹{(selectedPlayer.credit_limit || 0).toLocaleString()}
                      {selectedPlayer.credit_enabled && (
                        <Badge className="ml-2 bg-green-600 text-white text-xs">Enabled</Badge>
                      )}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm" style={{ color: '#94A3B8' }}>Status</p>
                    <Badge className={selectedPlayer.is_active ? 'bg-green-600 text-white' : 'bg-red-600 text-white'}>
                      {selectedPlayer.is_active ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-sm" style={{ color: '#94A3B8' }}>Registered</p>
                    <p style={{ color: '#F8FAFC' }}>{formatDate(selectedPlayer.created_at)}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* View KYC Dialog */}
      <Dialog open={showKycDialog} onOpenChange={setShowKycDialog}>
        <DialogContent className="bg-gray-800 border-gray-700 text-white max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle style={{ color: '#D4AA5A' }}>
              KYC Documents - {selectedPlayer?.full_name || selectedPlayer?.fullName || selectedPlayer?.email}
            </DialogTitle>
            <DialogDescription style={{ color: '#94A3B8' }}>
              View KYC verification documents
            </DialogDescription>
          </DialogHeader>
          {selectedPlayer && (
            <div className="space-y-4 py-4">
              <p style={{ color: '#94A3B8' }}>KYC documents will be displayed here</p>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Enable Credit Dialog */}
      <Dialog open={showCreditDialog} onOpenChange={setShowCreditDialog}>
        <DialogContent className="bg-gray-800 border-gray-700 text-white max-w-md">
          <DialogHeader>
            <DialogTitle style={{ color: '#D4AA5A' }}>Enable Credit</DialogTitle>
            <DialogDescription style={{ color: '#94A3B8' }}>
              Configure credit settings for {selectedPlayer?.full_name || selectedPlayer?.fullName || selectedPlayer?.email}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="credit-limit" style={{ color: '#F8FAFC' }}>Credit Limit</Label>
              <NumberInput
                id="credit-limit"
                type="number"
                value={creditForm.creditLimit}
                onChange={(e) => setCreditForm({ ...creditForm, creditLimit: e.target.value })}
                className="bg-gray-700 border-gray-600 text-white"
                placeholder="Enter credit limit"
              />
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="credit-enabled"
                checked={creditForm.enabled}
                onChange={(e) => setCreditForm({ ...creditForm, enabled: e.target.checked })}
                className="w-4 h-4"
              />
              <Label htmlFor="credit-enabled" style={{ color: '#F8FAFC' }}>Enable Credit</Label>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowCreditDialog(false)}
              className="border-gray-600 text-gray-200 hover:bg-gray-700"
            >
              Cancel
            </Button>
            <Button
              onClick={handleCreditSubmit}
              disabled={submitting}
              className="bg-yellow-600 hover:bg-yellow-700 text-gray-900"
            >
              {submitting ? 'Saving...' : 'Save'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent className="bg-gray-800 border-gray-700">
          <AlertDialogHeader>
            <AlertDialogTitle style={{ color: '#DC2626' }}>Delete Player</AlertDialogTitle>
            <AlertDialogDescription style={{ color: '#94A3B8' }}>
              Are you sure you want to delete {selectedPlayer?.full_name || selectedPlayer?.fullName || selectedPlayer?.email}? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => setShowDeleteDialog(false)}
              className="border-gray-600 text-gray-200 hover:bg-gray-700"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              disabled={submitting}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {submitting ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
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
