"use client"

import { useState, useEffect } from "react"
import { Users, Search, Eye, Download, Mail, Calendar, Activity, Wallet, Shield, TrendingUp, FileCheck } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { dashboardApi } from "@/lib/api"
import { ToastProvider, useToast } from "@/components/ui/toast"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

// Mock data for when API is not available
const mockPlayers = [
  { id: '1', full_name: 'test test', email: 'test@glas.com', phone: '+1234567890', kyc_status: 'verified', is_active: true, balance: 0, credit_limit: 0, created_at: '2025-11-06', last_active: null, game_requests: 0, game_requests_approved: 0 },
  { id: '2', full_name: 'X Y', email: 'admin@staibltech.com', phone: '+1234567891', kyc_status: 'pending', is_active: true, balance: 0, credit_limit: 0, created_at: '2025-10-24', last_active: null, game_requests: 0, game_requests_approved: 0 },
  { id: '3', full_name: 'John Player', email: 'john@example.com', phone: '+1234567892', kyc_status: 'verified', is_active: true, balance: 50000, credit_limit: 100000, created_at: '2024-01-15', last_active: '2024-01-20', game_requests: 5, game_requests_approved: 3 },
  { id: '4', full_name: 'Jane Player', email: 'jane@example.com', phone: '+1234567893', kyc_status: 'rejected', is_active: false, balance: 0, credit_limit: 0, created_at: '2024-02-10', last_active: null, game_requests: 0, game_requests_approved: 0 },
]

interface Player {
  id: string
  full_name?: string
  fullName?: string
  email: string
  phone?: string
  kyc_status?: 'verified' | 'pending' | 'rejected' | 'not_submitted'
  is_active?: boolean
  balance?: number
  credit_limit?: number
  created_at?: string
  createdAt?: string
  last_active?: string | null
  game_requests?: number
  game_requests_approved?: number
}

function PlayersPageContent() {
  const { showToast } = useToast()
  const [players, setPlayers] = useState<Player[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [kycFilter, setKycFilter] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [showViewDialog, setShowViewDialog] = useState(false)
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null)

  useEffect(() => {
    fetchPlayers()
  }, [])

  const fetchPlayers = async () => {
    setLoading(true)
    try {
      setPlayers(mockPlayers)
    } catch (error: any) {
      console.error('Failed to fetch players:', error)
      setPlayers(mockPlayers)
      showToast('error', 'Using mock data - API unavailable')
    } finally {
      setLoading(false)
    }
  }

  const handleViewPlayer = (player: Player) => {
    setSelectedPlayer(player)
    setShowViewDialog(true)
  }

  const handleDownloadKyc = (player: Player) => {
    showToast('info', `Downloading KYC documents for ${player.full_name || player.email}`)
    // Implement KYC download logic
  }

  const filteredPlayers = players.filter(player => {
    const matchesSearch = !searchQuery || 
      (player.full_name || player.fullName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      player.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (player.phone || '').includes(searchQuery)
    
    const matchesKyc = kycFilter === 'all' || player.kyc_status === kycFilter
    const matchesStatus = statusFilter === 'all' || 
      (statusFilter === 'active' && player.is_active) ||
      (statusFilter === 'inactive' && !player.is_active)
    
    return matchesSearch && matchesKyc && matchesStatus
  })

  const getInitials = (name: string): string => {
    const parts = name.split(' ')
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase()
    }
    return name[0].toUpperCase()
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
            <Users className="w-6 h-6" style={{ color: '#D4AA5A' }} />
            <h1 className="text-2xl font-bold" style={{ color: '#D4AA5A' }}>Players Management</h1>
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
              placeholder="Search players by name, email, or phone..."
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
          <Select value={kycFilter} onValueChange={setKycFilter}>
            <SelectTrigger className="w-full md:w-[150px]" style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A', color: '#F8FAFC' }}>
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
      </header>

      <main className="p-6">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-400"></div>
          </div>
        ) : filteredPlayers.length === 0 ? (
          <div className="text-center py-12" style={{ color: '#94A3B8' }}>
            No players found
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredPlayers.map((player) => {
              const initials = getInitials(player.full_name || player.fullName || player.email)
              return (
                <Card key={player.id} style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A', borderWidth: '2px' }}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-4 flex-1">
                        {/* Avatar */}
                        <div 
                          className="w-16 h-16 rounded-full flex items-center justify-center text-white font-bold text-xl flex-shrink-0"
                          style={{ background: 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)' }}
                        >
                          {initials}
                        </div>

                        {/* Player Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2 mb-2">
                            <h3 className="font-semibold text-lg" style={{ color: '#F8FAFC' }}>
                              {player.full_name || player.fullName || 'N/A'}
                            </h3>
                            {player.is_active && (
                              <Badge className="bg-green-600 text-white text-xs">Active</Badge>
                            )}
                            {player.kyc_status === 'verified' && (
                              <Badge className="bg-green-600 text-white text-xs">Verified</Badge>
                            )}
                            {player.kyc_status === 'pending' && (
                              <Badge className="bg-yellow-600 text-white text-xs">Pending</Badge>
                            )}
                          </div>

                          <div className="space-y-2">
                            <div className="flex items-center space-x-2 text-sm" style={{ color: '#94A3B8' }}>
                              <Mail className="w-4 h-4" />
                              <span>{player.email}</span>
                            </div>

                            <div className="flex items-center space-x-2 text-sm" style={{ color: '#94A3B8' }}>
                              <Calendar className="w-4 h-4" />
                              <span>{formatDate(player.created_at)}</span>
                            </div>

                            <div className="flex items-center space-x-2 text-sm" style={{ color: '#94A3B8' }}>
                              <Activity className="w-4 h-4" />
                              <span>test</span>
                              <span className="mx-2">•</span>
                              <span>Last Active: {player.last_active ? formatDate(player.last_active) : 'Never'}</span>
                            </div>

                            <div className="grid grid-cols-3 gap-4 mt-4 pt-4" style={{ borderTopColor: '#2A2A2A', borderTopWidth: '1px' }}>
                              <div>
                                <div className="flex items-center space-x-1 text-sm mb-1" style={{ color: '#94A3B8' }}>
                                  <Wallet className="w-4 h-4" />
                                  <span>Balance:</span>
                                </div>
                                <p className="font-semibold" style={{ color: '#F8FAFC' }}>
                                  ₹{(player.balance || 0).toLocaleString()}
                                </p>
                              </div>
                              <div>
                                <div className="flex items-center space-x-1 text-sm mb-1" style={{ color: '#94A3B8' }}>
                                  <Shield className="w-4 h-4" />
                                  <span>Credit Limit:</span>
                                </div>
                                <p className="font-semibold" style={{ color: '#F8FAFC' }}>
                                  ₹{(player.credit_limit || 0).toLocaleString()}
                                </p>
                              </div>
                              <div>
                                <div className="flex items-center space-x-1 text-sm mb-1" style={{ color: '#94A3B8' }}>
                                  <TrendingUp className="w-4 h-4" />
                                  <span>Game Requests:</span>
                                </div>
                                <p className="font-semibold" style={{ color: '#F8FAFC' }}>
                                  {player.game_requests || 0} ({player.game_requests_approved || 0} approved)
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex flex-col space-y-2 ml-4">
                        <Button
                          className="bg-blue-600 hover:bg-blue-700 text-white"
                          onClick={() => handleViewPlayer(player)}
                        >
                          <Eye className="w-4 h-4 mr-2" />
                          View Profile
                        </Button>
                        <Button
                          variant="outline"
                          className="bg-gray-700 border-gray-600 text-gray-200 hover:bg-gray-600"
                          onClick={() => handleDownloadKyc(player)}
                        >
                          <Download className="w-4 h-4 mr-2" />
                          Download KYC
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </main>

      {/* View Player Dialog */}
      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent className="bg-gray-800 border-gray-700 text-white max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle style={{ color: '#D4AA5A' }}>
              Player Profile - {selectedPlayer?.full_name || selectedPlayer?.fullName || selectedPlayer?.email}
            </DialogTitle>
            <DialogDescription style={{ color: '#94A3B8' }}>
              View complete player information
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
                    <p className="text-sm" style={{ color: '#94A3B8' }}>Phone</p>
                    <p style={{ color: '#F8FAFC' }}>{selectedPlayer.phone || 'Not provided'}</p>
                  </div>
                  <div>
                    <p className="text-sm" style={{ color: '#94A3B8' }}>KYC Status</p>
                    <Badge className={
                      selectedPlayer.kyc_status === 'verified' ? 'bg-green-600 text-white' :
                      selectedPlayer.kyc_status === 'pending' ? 'bg-yellow-600 text-white' :
                      selectedPlayer.kyc_status === 'rejected' ? 'bg-red-600 text-white' :
                      'bg-gray-600 text-white'
                    }>
                      {selectedPlayer.kyc_status || 'Not Submitted'}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-sm" style={{ color: '#94A3B8' }}>Balance</p>
                    <p style={{ color: '#F8FAFC' }}>₹{(selectedPlayer.balance || 0).toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-sm" style={{ color: '#94A3B8' }}>Credit Limit</p>
                    <p style={{ color: '#F8FAFC' }}>₹{(selectedPlayer.credit_limit || 0).toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-sm" style={{ color: '#94A3B8' }}>Status</p>
                    <Badge className={selectedPlayer.is_active ? 'bg-green-600 text-white' : 'bg-red-600 text-white'}>
                      {selectedPlayer.is_active ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-sm" style={{ color: '#94A3B8' }}>Joined Date</p>
                    <p style={{ color: '#F8FAFC' }}>{formatDate(selectedPlayer.created_at)}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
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
