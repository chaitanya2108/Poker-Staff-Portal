"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Trophy, Plus, Edit, Trash2, Eye, Users, Calendar, DollarSign, Filter, Search } from "lucide-react"
import { StaffManagementHeader } from "@/components/staff"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { DateTimePicker } from "@/components/ui/datetime-picker"
import { ToastProvider, useToast } from "@/components/ui/toast"
import { dashboardApi } from "@/lib/api"

interface Tournament {
  id: string
  name: string
  description?: string
  tournamentType: 'Freezeout' | 'Rebuy' | 'Satellite'
  gameType: 'TEXAS_HOLDEM' | 'OMAHA' | 'POT_LIMIT_OMAHA' | 'SEVEN_CARD_STUD'
  buyIn: string | number
  rake: string | number
  guaranteedPrizePool?: string | number
  currentPrizePool: string | number
  maxPlayers: number
  currentPlayers: number
  minPlayers: number
  startingChips: string | number
  levelDuration: number
  lateRegistration: number
  registrationStart: string
  registrationEnd: string
  startTime: string
  enableBreaks: boolean
  allowRebuys: boolean
  satelliteTournament: boolean
  status: 'Scheduled' | 'Registration_Open' | 'In_Progress' | 'Completed' | 'Cancelled'
  createdAt: string
  updatedAt: string
  startedAt?: string | null
  completedAt?: string | null
}

function TournamentsPageContent() {
  const router = useRouter()
  const { showToast } = useToast()
  const [tournaments, setTournaments] = useState<Tournament[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'Scheduled' | 'Registration_Open' | 'In_Progress' | 'Completed' | 'Cancelled'>('ALL')
  const [searchQuery, setSearchQuery] = useState('')
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [showViewDialog, setShowViewDialog] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [selectedTournament, setSelectedTournament] = useState<Tournament | null>(null)
  const [submitting, setSubmitting] = useState(false)
  
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    tournamentType: 'Freezeout' as 'Freezeout' | 'Rebuy' | 'Satellite',
    gameType: 'TEXAS_HOLDEM' as 'TEXAS_HOLDEM' | 'OMAHA' | 'POT_LIMIT_OMAHA' | 'SEVEN_CARD_STUD',
    buyIn: '',
    rake: '',
    guaranteedPrizePool: '',
    maxPlayers: '',
    minPlayers: '',
    startingChips: '',
    levelDuration: '',
    lateRegistration: '',
    registrationStart: '',
    registrationEnd: '',
    startTime: '',
    enableBreaks: true,
    allowRebuys: false,
    satelliteTournament: false,
  })

  // Mock tournaments data
  const mockTournaments: Tournament[] = [
    {
      id: '1',
      name: 'Weekly Championship',
      description: 'Weekly high-stakes tournament',
      tournamentType: 'Freezeout',
      gameType: 'TEXAS_HOLDEM',
      buyIn: 500000, // 5000 in cents
      rake: 50000, // 500 in cents
      guaranteedPrizePool: 5000000, // 50000 in cents
      currentPrizePool: 5500000, // 55000 in cents
      maxPlayers: 100,
      currentPlayers: 45,
      minPlayers: 20,
      startingChips: 100000, // 1000 in cents
      levelDuration: 15,
      lateRegistration: 30,
      registrationStart: new Date(Date.now() + 86400000).toISOString(),
      registrationEnd: new Date(Date.now() + 172800000).toISOString(),
      startTime: new Date(Date.now() + 172800000).toISOString(),
      enableBreaks: true,
      allowRebuys: false,
      satelliteTournament: false,
      status: 'Registration_Open',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: '2',
      name: 'Sunday Special',
      description: 'Sunday afternoon tournament',
      tournamentType: 'Rebuy',
      gameType: 'POT_LIMIT_OMAHA',
      buyIn: 200000, // 2000 in cents
      rake: 20000, // 200 in cents
      currentPrizePool: 2400000, // 24000 in cents
      maxPlayers: 50,
      currentPlayers: 32,
      minPlayers: 10,
      startingChips: 50000, // 500 in cents
      levelDuration: 12,
      lateRegistration: 20,
      registrationStart: new Date(Date.now() - 86400000).toISOString(),
      registrationEnd: new Date(Date.now() + 86400000).toISOString(),
      startTime: new Date(Date.now() + 86400000).toISOString(),
      enableBreaks: true,
      allowRebuys: true,
      satelliteTournament: false,
      status: 'In_Progress',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      startedAt: new Date(Date.now() - 3600000).toISOString(),
    },
    {
      id: '3',
      name: 'Satellite to Main Event',
      description: 'Win your way to the main event',
      tournamentType: 'Satellite',
      gameType: 'TEXAS_HOLDEM',
      buyIn: 100000, // 1000 in cents
      rake: 10000, // 100 in cents
      currentPrizePool: 1200000, // 12000 in cents
      maxPlayers: 30,
      currentPlayers: 18,
      minPlayers: 5,
      startingChips: 30000, // 300 in cents
      levelDuration: 10,
      lateRegistration: 15,
      registrationStart: new Date(Date.now() + 3600000).toISOString(),
      registrationEnd: new Date(Date.now() + 7200000).toISOString(),
      startTime: new Date(Date.now() + 7200000).toISOString(),
      enableBreaks: false,
      allowRebuys: false,
      satelliteTournament: true,
      status: 'Scheduled',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: '4',
      name: 'Friday Night Poker',
      description: 'Weekly Friday tournament',
      tournamentType: 'Freezeout',
      gameType: 'TEXAS_HOLDEM',
      buyIn: 300000, // 3000 in cents
      rake: 30000, // 300 in cents
      currentPrizePool: 3000000, // 30000 in cents
      maxPlayers: 80,
      currentPlayers: 80,
      minPlayers: 15,
      startingChips: 80000, // 800 in cents
      levelDuration: 20,
      lateRegistration: 40,
      registrationStart: new Date(Date.now() - 172800000).toISOString(),
      registrationEnd: new Date(Date.now() - 86400000).toISOString(),
      startTime: new Date(Date.now() - 86400000).toISOString(),
      enableBreaks: true,
      allowRebuys: false,
      satelliteTournament: false,
      status: 'Completed',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      startedAt: new Date(Date.now() - 86400000).toISOString(),
      completedAt: new Date(Date.now() - 43200000).toISOString(),
    },
  ]

  useEffect(() => {
    // Simulate loading
    setTimeout(() => {
      setTournaments(mockTournaments)
      setLoading(false)
    }, 500)
  }, [])

  const handleCreate = () => {
    setFormData({
      name: '',
      description: '',
      tournamentType: 'Freezeout',
      gameType: 'TEXAS_HOLDEM',
      buyIn: '',
      rake: '',
      guaranteedPrizePool: '',
      maxPlayers: '',
      minPlayers: '',
      startingChips: '',
      levelDuration: '',
      lateRegistration: '',
      registrationStart: '',
      registrationEnd: '',
      startTime: '',
      enableBreaks: true,
      allowRebuys: false,
      satelliteTournament: false,
    })
    setShowCreateDialog(true)
  }

  const handleEdit = (tournament: Tournament) => {
    setSelectedTournament(tournament)
    setFormData({
      name: tournament.name,
      description: tournament.description || '',
      tournamentType: tournament.tournamentType,
      gameType: tournament.gameType,
      buyIn: typeof tournament.buyIn === 'string' ? String(parseInt(tournament.buyIn) / 100) : String(tournament.buyIn / 100),
      rake: typeof tournament.rake === 'string' ? String(parseInt(tournament.rake) / 100) : String(tournament.rake / 100),
      guaranteedPrizePool: tournament.guaranteedPrizePool ? (typeof tournament.guaranteedPrizePool === 'string' ? String(parseInt(tournament.guaranteedPrizePool) / 100) : String(tournament.guaranteedPrizePool / 100)) : '',
      maxPlayers: String(tournament.maxPlayers),
      minPlayers: String(tournament.minPlayers),
      startingChips: typeof tournament.startingChips === 'string' ? String(parseInt(tournament.startingChips) / 100) : String(tournament.startingChips / 100),
      levelDuration: String(tournament.levelDuration),
      lateRegistration: String(tournament.lateRegistration),
      registrationStart: tournament.registrationStart,
      registrationEnd: tournament.registrationEnd,
      startTime: tournament.startTime,
      enableBreaks: tournament.enableBreaks,
      allowRebuys: tournament.allowRebuys,
      satelliteTournament: tournament.satelliteTournament,
    })
    setShowEditDialog(true)
  }

  const handleView = (tournament: Tournament) => {
    setSelectedTournament(tournament)
    setShowViewDialog(true)
  }

  const handleDelete = (tournament: Tournament) => {
    setSelectedTournament(tournament)
    setShowDeleteDialog(true)
  }

  const handleCreateSubmit = async () => {
    if (!formData.name || !formData.buyIn || !formData.maxPlayers || !formData.minPlayers || !formData.startTime) {
      showToast('error', 'Please fill in all required fields')
      return
    }

    setSubmitting(true)
    // Simulate API call
    setTimeout(() => {
      const newTournament: Tournament = {
        id: String(Date.now()),
        name: formData.name,
        description: formData.description || undefined,
        tournamentType: formData.tournamentType,
        gameType: formData.gameType,
        buyIn: Math.round(parseFloat(formData.buyIn) * 100),
        rake: Math.round(parseFloat(formData.rake || '0') * 100),
        guaranteedPrizePool: formData.guaranteedPrizePool ? Math.round(parseFloat(formData.guaranteedPrizePool) * 100) : undefined,
        currentPrizePool: Math.round(parseFloat(formData.buyIn) * 100),
        maxPlayers: parseInt(formData.maxPlayers),
        currentPlayers: 0,
        minPlayers: parseInt(formData.minPlayers),
        startingChips: Math.round(parseFloat(formData.startingChips) * 100),
        levelDuration: parseInt(formData.levelDuration),
        lateRegistration: parseInt(formData.lateRegistration),
        registrationStart: formData.registrationStart,
        registrationEnd: formData.registrationEnd,
        startTime: formData.startTime,
        enableBreaks: formData.enableBreaks,
        allowRebuys: formData.allowRebuys,
        satelliteTournament: formData.satelliteTournament,
        status: 'Scheduled',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
      setTournaments([...tournaments, newTournament])
      showToast('success', 'Tournament created successfully')
      setShowCreateDialog(false)
      setSubmitting(false)
    }, 500)
  }

  const handleEditSubmit = async () => {
    if (!selectedTournament) return

    setSubmitting(true)
    // Simulate API call
    setTimeout(() => {
      const updatedTournaments = tournaments.map(t => {
        if (t.id === selectedTournament.id) {
          return {
            ...t,
            name: formData.name || t.name,
            description: formData.description !== undefined ? formData.description : t.description,
            tournamentType: formData.tournamentType || t.tournamentType,
            gameType: formData.gameType || t.gameType,
            buyIn: formData.buyIn ? Math.round(parseFloat(formData.buyIn) * 100) : t.buyIn,
            rake: formData.rake ? Math.round(parseFloat(formData.rake) * 100) : t.rake,
            guaranteedPrizePool: formData.guaranteedPrizePool ? Math.round(parseFloat(formData.guaranteedPrizePool) * 100) : t.guaranteedPrizePool,
            maxPlayers: formData.maxPlayers ? parseInt(formData.maxPlayers) : t.maxPlayers,
            minPlayers: formData.minPlayers ? parseInt(formData.minPlayers) : t.minPlayers,
            startingChips: formData.startingChips ? Math.round(parseFloat(formData.startingChips) * 100) : t.startingChips,
            levelDuration: formData.levelDuration ? parseInt(formData.levelDuration) : t.levelDuration,
            lateRegistration: formData.lateRegistration ? parseInt(formData.lateRegistration) : t.lateRegistration,
            registrationStart: formData.registrationStart || t.registrationStart,
            registrationEnd: formData.registrationEnd || t.registrationEnd,
            startTime: formData.startTime || t.startTime,
            enableBreaks: formData.enableBreaks,
            allowRebuys: formData.allowRebuys,
            satelliteTournament: formData.satelliteTournament,
            updatedAt: new Date().toISOString(),
          }
        }
        return t
      })
      setTournaments(updatedTournaments)
      showToast('success', 'Tournament updated successfully')
      setShowEditDialog(false)
      setSubmitting(false)
    }, 500)
  }

  const handleDeleteConfirm = async () => {
    if (!selectedTournament) return

    setSubmitting(true)
    // Simulate API call
    setTimeout(() => {
      setTournaments(tournaments.filter(t => t.id !== selectedTournament.id))
      showToast('success', 'Tournament deleted successfully')
      setShowDeleteDialog(false)
      setSubmitting(false)
    }, 300)
  }

  const formatAmount = (amount: string | number): string => {
    const numAmount = typeof amount === 'string' ? parseInt(amount, 10) : amount
    return `₹${(numAmount / 100).toLocaleString()}`
  }

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { bg: string; text: string }> = {
      Scheduled: { bg: 'bg-gray-600', text: 'text-white' },
      Registration_Open: { bg: 'bg-blue-600', text: 'text-white' },
      In_Progress: { bg: 'bg-green-600', text: 'text-white' },
      Completed: { bg: 'bg-purple-600', text: 'text-white' },
      Cancelled: { bg: 'bg-red-600', text: 'text-white' },
    }
    const config = statusConfig[status] || { bg: 'bg-gray-600', text: 'text-white' }
    return (
      <Badge className={`${config.bg} ${config.text} px-3 py-1 rounded-full`}>
        {status.replace('_', ' ')}
      </Badge>
    )
  }

  const filteredTournaments = tournaments.filter(t => {
    const matchesStatus = statusFilter === 'ALL' || t.status === statusFilter
    const matchesSearch = !searchQuery || 
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.description?.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesStatus && matchesSearch
  })

  return (
    <div className="w-full max-w-none overflow-x-hidden min-h-screen bg-gray-900">
      <StaffManagementHeader
        title="Tournament Management"
        description="Create and manage poker tournaments"
        actionButton={{
          label: 'Create Tournament',
          icon: Plus,
          onClick: handleCreate,
        }}
      />

      <main className="p-6">
        {/* Filters */}
        <Card style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A', borderWidth: '2px', marginBottom: '24px' }}>
          <CardContent className="p-4">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div className="flex items-center space-x-4 flex-1 min-w-[300px]">
                <Search className="w-5 h-5" style={{ color: '#D4AA5A' }} />
                <Input
                  placeholder="Search tournaments..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1"
                  style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}
                />
              </div>
              <div className="flex items-center space-x-4">
                <Filter className="w-5 h-5" style={{ color: '#D4AA5A' }} />
                <Label htmlFor="status-filter" style={{ color: '#F8FAFC' }}>Status:</Label>
                <Select value={statusFilter} onValueChange={(value: any) => setStatusFilter(value)}>
                  <SelectTrigger 
                    id="status-filter" 
                    className="w-[180px]"
                    style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}
                  >
                    <SelectValue placeholder="All Statuses" />
                  </SelectTrigger>
                  <SelectContent style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A' }}>
                    <SelectItem value="ALL" style={{ color: '#F8FAFC' }}>All Statuses</SelectItem>
                    <SelectItem value="Scheduled" style={{ color: '#F8FAFC' }}>Scheduled</SelectItem>
                    <SelectItem value="Registration_Open" style={{ color: '#F8FAFC' }}>Registration Open</SelectItem>
                    <SelectItem value="In_Progress" style={{ color: '#F8FAFC' }}>In Progress</SelectItem>
                    <SelectItem value="Completed" style={{ color: '#F8FAFC' }}>Completed</SelectItem>
                    <SelectItem value="Cancelled" style={{ color: '#F8FAFC' }}>Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Badge className="bg-gray-700 text-white px-3 py-1">
                {filteredTournaments.length} {statusFilter === 'ALL' ? 'Total' : statusFilter.replace('_', ' ')}
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Tournaments List */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-400"></div>
          </div>
        ) : filteredTournaments.length === 0 ? (
          <Card style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A', borderWidth: '2px' }}>
            <CardContent className="p-12 text-center">
              <Trophy className="w-16 h-16 mx-auto mb-4" style={{ color: '#64748B', opacity: 0.5 }} />
              <p style={{ color: '#94A3B8' }}>No tournaments found</p>
              <Button
                onClick={handleCreate}
                className="mt-4"
                style={{ background: 'linear-gradient(135deg, #B8944A 0%, #A8853F 100%)', color: '#0B0F12' }}
              >
                <Plus className="w-4 h-4 mr-2" />
                Create Tournament
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTournaments.map((tournament) => (
              <Card
                key={tournament.id}
                className="relative overflow-hidden"
                style={{ 
                  backgroundColor: '#13161B', 
                  borderColor: '#2A2A2A', 
                  borderWidth: '2px',
                  borderRadius: '12px',
                }}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg mb-2" style={{ color: '#F8FAFC' }}>
                        {tournament.name}
                      </CardTitle>
                      {getStatusBadge(tournament.status)}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 mb-4">
                    <div className="flex items-center justify-between text-sm">
                      <span style={{ color: '#94A3B8' }}>Buy-in:</span>
                      <span style={{ color: '#F8FAFC', fontWeight: 600 }}>{formatAmount(tournament.buyIn)}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span style={{ color: '#94A3B8' }}>Prize Pool:</span>
                      <span style={{ color: '#F8FAFC', fontWeight: 600 }}>{formatAmount(tournament.currentPrizePool)}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span style={{ color: '#94A3B8' }}>Players:</span>
                      <span style={{ color: '#F8FAFC', fontWeight: 600 }}>{tournament.currentPlayers}/{tournament.maxPlayers}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span style={{ color: '#94A3B8' }}>Game Type:</span>
                      <span style={{ color: '#F8FAFC', fontWeight: 600 }}>{tournament.gameType.replace('_', ' ')}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span style={{ color: '#94A3B8' }}>Start Time:</span>
                      <span style={{ color: '#F8FAFC', fontWeight: 600 }}>
                        {new Date(tournament.startTime).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 pt-4 border-t" style={{ borderColor: '#2A2A2A' }}>
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1"
                      style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}
                      onClick={() => handleView(tournament)}
                    >
                      <Eye className="w-4 h-4 mr-1" />
                      View
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1"
                      style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}
                      onClick={() => handleEdit(tournament)}
                    >
                      <Edit className="w-4 h-4 mr-1" />
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      style={{ backgroundColor: '#0B0F12', borderColor: '#DC2626', color: '#DC2626' }}
                      onClick={() => handleDelete(tournament)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>

      {/* Create Tournament Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto" style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A' }}>
          <DialogHeader>
            <DialogTitle style={{ color: '#D4AA5A' }}>Create Tournament</DialogTitle>
            <DialogDescription style={{ color: '#94A3B8' }}>
              Fill in the details to create a new tournament
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name" style={{ color: '#F8FAFC' }}>Tournament Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="tournamentType" style={{ color: '#F8FAFC' }}>Tournament Type *</Label>
                <Select value={formData.tournamentType} onValueChange={(value: any) => setFormData({ ...formData, tournamentType: value })}>
                  <SelectTrigger style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A' }}>
                    <SelectItem value="Freezeout" style={{ color: '#F8FAFC' }}>Freezeout</SelectItem>
                    <SelectItem value="Rebuy" style={{ color: '#F8FAFC' }}>Rebuy</SelectItem>
                    <SelectItem value="Satellite" style={{ color: '#F8FAFC' }}>Satellite</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description" style={{ color: '#F8FAFC' }}>Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}
                rows={3}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="gameType" style={{ color: '#F8FAFC' }}>Game Type *</Label>
                <Select value={formData.gameType} onValueChange={(value: any) => setFormData({ ...formData, gameType: value })}>
                  <SelectTrigger style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A' }}>
                    <SelectItem value="TEXAS_HOLDEM" style={{ color: '#F8FAFC' }}>Texas Hold'em</SelectItem>
                    <SelectItem value="OMAHA" style={{ color: '#F8FAFC' }}>Omaha</SelectItem>
                    <SelectItem value="POT_LIMIT_OMAHA" style={{ color: '#F8FAFC' }}>Pot Limit Omaha</SelectItem>
                    <SelectItem value="SEVEN_CARD_STUD" style={{ color: '#F8FAFC' }}>Seven Card Stud</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="buyIn" style={{ color: '#F8FAFC' }}>Buy-in (₹) *</Label>
                <Input
                  id="buyIn"
                  type="number"
                  value={formData.buyIn}
                  onChange={(e) => setFormData({ ...formData, buyIn: e.target.value })}
                  style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="rake" style={{ color: '#F8FAFC' }}>Rake (₹) *</Label>
                <Input
                  id="rake"
                  type="number"
                  value={formData.rake}
                  onChange={(e) => setFormData({ ...formData, rake: e.target.value })}
                  style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="guaranteedPrizePool" style={{ color: '#F8FAFC' }}>Guaranteed Prize Pool (₹)</Label>
                <Input
                  id="guaranteedPrizePool"
                  type="number"
                  value={formData.guaranteedPrizePool}
                  onChange={(e) => setFormData({ ...formData, guaranteedPrizePool: e.target.value })}
                  style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="maxPlayers" style={{ color: '#F8FAFC' }}>Max Players *</Label>
                <Input
                  id="maxPlayers"
                  type="number"
                  value={formData.maxPlayers}
                  onChange={(e) => setFormData({ ...formData, maxPlayers: e.target.value })}
                  style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="minPlayers" style={{ color: '#F8FAFC' }}>Min Players *</Label>
                <Input
                  id="minPlayers"
                  type="number"
                  value={formData.minPlayers}
                  onChange={(e) => setFormData({ ...formData, minPlayers: e.target.value })}
                  style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="startingChips" style={{ color: '#F8FAFC' }}>Starting Chips (₹) *</Label>
                <Input
                  id="startingChips"
                  type="number"
                  value={formData.startingChips}
                  onChange={(e) => setFormData({ ...formData, startingChips: e.target.value })}
                  style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="levelDuration" style={{ color: '#F8FAFC' }}>Level Duration (min) *</Label>
                <Input
                  id="levelDuration"
                  type="number"
                  value={formData.levelDuration}
                  onChange={(e) => setFormData({ ...formData, levelDuration: e.target.value })}
                  style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="lateRegistration" style={{ color: '#F8FAFC' }}>Late Registration (min) *</Label>
                <Input
                  id="lateRegistration"
                  type="number"
                  value={formData.lateRegistration}
                  onChange={(e) => setFormData({ ...formData, lateRegistration: e.target.value })}
                  style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}
                />
              </div>
            </div>
            <div className="space-y-4">
              <Label style={{ color: '#F8FAFC' }}>Dates & Times *</Label>
              <div className="grid grid-cols-3 gap-4">
                <DateTimePicker
                  id="registrationStart"
                  label="Registration Start"
                  value={formData.registrationStart}
                  onChange={(value) => setFormData({ ...formData, registrationStart: value })}
                  placeholder="Select registration start"
                />
                <DateTimePicker
                  id="registrationEnd"
                  label="Registration End"
                  value={formData.registrationEnd}
                  onChange={(value) => setFormData({ ...formData, registrationEnd: value })}
                  placeholder="Select registration end"
                />
                <DateTimePicker
                  id="startTime"
                  label="Start Time"
                  value={formData.startTime}
                  onChange={(value) => setFormData({ ...formData, startTime: value })}
                  placeholder="Select start time"
                />
              </div>
            </div>
            <div className="space-y-3 pt-4 border-t" style={{ borderColor: '#2A2A2A' }}>
              <div className="flex items-center justify-between">
                <Label htmlFor="enableBreaks" style={{ color: '#F8FAFC', cursor: 'pointer' }}>Enable Breaks</Label>
                <button
                  type="button"
                  className="w-12 h-6 rounded-full relative transition-all duration-300"
                  style={{ backgroundColor: formData.enableBreaks ? '#D4AA5A' : '#64748B', cursor: 'pointer' }}
                  onClick={() => setFormData({ ...formData, enableBreaks: !formData.enableBreaks })}
                >
                  <span 
                    className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-md transition-all duration-300"
                    style={{ transform: formData.enableBreaks ? 'translateX(24px)' : 'translateX(0px)' }}
                  />
                </button>
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="allowRebuys" style={{ color: '#F8FAFC', cursor: 'pointer' }}>Allow Rebuys</Label>
                <button
                  type="button"
                  className="w-12 h-6 rounded-full relative transition-all duration-300"
                  style={{ backgroundColor: formData.allowRebuys ? '#D4AA5A' : '#64748B', cursor: 'pointer' }}
                  onClick={() => setFormData({ ...formData, allowRebuys: !formData.allowRebuys })}
                >
                  <span 
                    className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-md transition-all duration-300"
                    style={{ transform: formData.allowRebuys ? 'translateX(24px)' : 'translateX(0px)' }}
                  />
                </button>
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="satelliteTournament" style={{ color: '#F8FAFC', cursor: 'pointer' }}>Satellite Tournament</Label>
                <button
                  type="button"
                  className="w-12 h-6 rounded-full relative transition-all duration-300"
                  style={{ backgroundColor: formData.satelliteTournament ? '#D4AA5A' : '#64748B', cursor: 'pointer' }}
                  onClick={() => setFormData({ ...formData, satelliteTournament: !formData.satelliteTournament })}
                >
                  <span 
                    className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-md transition-all duration-300"
                    style={{ transform: formData.satelliteTournament ? 'translateX(24px)' : 'translateX(0px)' }}
                  />
                </button>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowCreateDialog(false)}
              style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleCreateSubmit}
              disabled={submitting}
              style={{ background: 'linear-gradient(135deg, #B8944A 0%, #A8853F 100%)', color: '#0B0F12' }}
            >
              {submitting ? 'Creating...' : 'Create Tournament'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Tournament Dialog - Similar structure to Create */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto" style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A' }}>
          <DialogHeader>
            <DialogTitle style={{ color: '#D4AA5A' }}>Edit Tournament</DialogTitle>
            <DialogDescription style={{ color: '#94A3B8' }}>
              Update tournament details
            </DialogDescription>
          </DialogHeader>
          {/* Same form fields as Create Dialog */}
          <div className="space-y-4 py-4">
            {/* Copy all form fields from Create Dialog */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name" style={{ color: '#F8FAFC' }}>Tournament Name *</Label>
                <Input
                  id="edit-name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-tournamentType" style={{ color: '#F8FAFC' }}>Tournament Type *</Label>
                <Select value={formData.tournamentType} onValueChange={(value: any) => setFormData({ ...formData, tournamentType: value })}>
                  <SelectTrigger style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A' }}>
                    <SelectItem value="Freezeout" style={{ color: '#F8FAFC' }}>Freezeout</SelectItem>
                    <SelectItem value="Rebuy" style={{ color: '#F8FAFC' }}>Rebuy</SelectItem>
                    <SelectItem value="Satellite" style={{ color: '#F8FAFC' }}>Satellite</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-description" style={{ color: '#F8FAFC' }}>Description</Label>
              <Textarea
                id="edit-description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}
                rows={3}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-gameType" style={{ color: '#F8FAFC' }}>Game Type *</Label>
                <Select value={formData.gameType} onValueChange={(value: any) => setFormData({ ...formData, gameType: value })}>
                  <SelectTrigger style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A' }}>
                    <SelectItem value="TEXAS_HOLDEM" style={{ color: '#F8FAFC' }}>Texas Hold'em</SelectItem>
                    <SelectItem value="OMAHA" style={{ color: '#F8FAFC' }}>Omaha</SelectItem>
                    <SelectItem value="POT_LIMIT_OMAHA" style={{ color: '#F8FAFC' }}>Pot Limit Omaha</SelectItem>
                    <SelectItem value="SEVEN_CARD_STUD" style={{ color: '#F8FAFC' }}>Seven Card Stud</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-buyIn" style={{ color: '#F8FAFC' }}>Buy-in (₹) *</Label>
                <Input
                  id="edit-buyIn"
                  type="number"
                  value={formData.buyIn}
                  onChange={(e) => setFormData({ ...formData, buyIn: e.target.value })}
                  style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-rake" style={{ color: '#F8FAFC' }}>Rake (₹) *</Label>
                <Input
                  id="edit-rake"
                  type="number"
                  value={formData.rake}
                  onChange={(e) => setFormData({ ...formData, rake: e.target.value })}
                  style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-guaranteedPrizePool" style={{ color: '#F8FAFC' }}>Guaranteed Prize Pool (₹)</Label>
                <Input
                  id="edit-guaranteedPrizePool"
                  type="number"
                  value={formData.guaranteedPrizePool}
                  onChange={(e) => setFormData({ ...formData, guaranteedPrizePool: e.target.value })}
                  style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-maxPlayers" style={{ color: '#F8FAFC' }}>Max Players *</Label>
                <Input
                  id="edit-maxPlayers"
                  type="number"
                  value={formData.maxPlayers}
                  onChange={(e) => setFormData({ ...formData, maxPlayers: e.target.value })}
                  style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-minPlayers" style={{ color: '#F8FAFC' }}>Min Players *</Label>
                <Input
                  id="edit-minPlayers"
                  type="number"
                  value={formData.minPlayers}
                  onChange={(e) => setFormData({ ...formData, minPlayers: e.target.value })}
                  style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-startingChips" style={{ color: '#F8FAFC' }}>Starting Chips (₹) *</Label>
                <Input
                  id="edit-startingChips"
                  type="number"
                  value={formData.startingChips}
                  onChange={(e) => setFormData({ ...formData, startingChips: e.target.value })}
                  style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-levelDuration" style={{ color: '#F8FAFC' }}>Level Duration (min) *</Label>
                <Input
                  id="edit-levelDuration"
                  type="number"
                  value={formData.levelDuration}
                  onChange={(e) => setFormData({ ...formData, levelDuration: e.target.value })}
                  style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-lateRegistration" style={{ color: '#F8FAFC' }}>Late Registration (min) *</Label>
                <Input
                  id="edit-lateRegistration"
                  type="number"
                  value={formData.lateRegistration}
                  onChange={(e) => setFormData({ ...formData, lateRegistration: e.target.value })}
                  style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}
                />
              </div>
            </div>
            <div className="space-y-4">
              <Label style={{ color: '#F8FAFC' }}>Dates & Times *</Label>
              <div className="grid grid-cols-3 gap-4">
                <DateTimePicker
                  id="edit-registrationStart"
                  label="Registration Start"
                  value={formData.registrationStart}
                  onChange={(value) => setFormData({ ...formData, registrationStart: value })}
                  placeholder="Select registration start"
                />
                <DateTimePicker
                  id="edit-registrationEnd"
                  label="Registration End"
                  value={formData.registrationEnd}
                  onChange={(value) => setFormData({ ...formData, registrationEnd: value })}
                  placeholder="Select registration end"
                />
                <DateTimePicker
                  id="edit-startTime"
                  label="Start Time"
                  value={formData.startTime}
                  onChange={(value) => setFormData({ ...formData, startTime: value })}
                  placeholder="Select start time"
                />
              </div>
            </div>
            <div className="space-y-3 pt-4 border-t" style={{ borderColor: '#2A2A2A' }}>
              <div className="flex items-center justify-between">
                <Label htmlFor="edit-enableBreaks" style={{ color: '#F8FAFC', cursor: 'pointer' }}>Enable Breaks</Label>
                <button
                  type="button"
                  className="w-12 h-6 rounded-full relative transition-all duration-300"
                  style={{ backgroundColor: formData.enableBreaks ? '#D4AA5A' : '#64748B', cursor: 'pointer' }}
                  onClick={() => setFormData({ ...formData, enableBreaks: !formData.enableBreaks })}
                >
                  <span 
                    className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-md transition-all duration-300"
                    style={{ transform: formData.enableBreaks ? 'translateX(24px)' : 'translateX(0px)' }}
                  />
                </button>
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="edit-allowRebuys" style={{ color: '#F8FAFC', cursor: 'pointer' }}>Allow Rebuys</Label>
                <button
                  type="button"
                  className="w-12 h-6 rounded-full relative transition-all duration-300"
                  style={{ backgroundColor: formData.allowRebuys ? '#D4AA5A' : '#64748B', cursor: 'pointer' }}
                  onClick={() => setFormData({ ...formData, allowRebuys: !formData.allowRebuys })}
                >
                  <span 
                    className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-md transition-all duration-300"
                    style={{ transform: formData.allowRebuys ? 'translateX(24px)' : 'translateX(0px)' }}
                  />
                </button>
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="edit-satelliteTournament" style={{ color: '#F8FAFC', cursor: 'pointer' }}>Satellite Tournament</Label>
                <button
                  type="button"
                  className="w-12 h-6 rounded-full relative transition-all duration-300"
                  style={{ backgroundColor: formData.satelliteTournament ? '#D4AA5A' : '#64748B', cursor: 'pointer' }}
                  onClick={() => setFormData({ ...formData, satelliteTournament: !formData.satelliteTournament })}
                >
                  <span 
                    className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-md transition-all duration-300"
                    style={{ transform: formData.satelliteTournament ? 'translateX(24px)' : 'translateX(0px)' }}
                  />
                </button>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowEditDialog(false)}
              style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleEditSubmit}
              disabled={submitting}
              style={{ background: 'linear-gradient(135deg, #B8944A 0%, #A8853F 100%)', color: '#0B0F12' }}
            >
              {submitting ? 'Updating...' : 'Update Tournament'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Tournament Dialog */}
      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A' }}>
          <DialogHeader>
            <DialogTitle style={{ color: '#D4AA5A' }}>
              {selectedTournament?.name}
            </DialogTitle>
            <DialogDescription style={{ color: '#94A3B8' }}>
              Tournament Details
            </DialogDescription>
          </DialogHeader>
          {selectedTournament && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label style={{ color: '#94A3B8' }}>Status</Label>
                  <div className="mt-1">{getStatusBadge(selectedTournament.status)}</div>
                </div>
                <div>
                  <Label style={{ color: '#94A3B8' }}>Tournament Type</Label>
                  <p style={{ color: '#F8FAFC' }}>{selectedTournament.tournamentType}</p>
                </div>
                <div>
                  <Label style={{ color: '#94A3B8' }}>Game Type</Label>
                  <p style={{ color: '#F8FAFC' }}>{selectedTournament.gameType.replace('_', ' ')}</p>
                </div>
                <div>
                  <Label style={{ color: '#94A3B8' }}>Buy-in</Label>
                  <p style={{ color: '#F8FAFC' }}>{formatAmount(selectedTournament.buyIn)}</p>
                </div>
                <div>
                  <Label style={{ color: '#94A3B8' }}>Rake</Label>
                  <p style={{ color: '#F8FAFC' }}>{formatAmount(selectedTournament.rake)}</p>
                </div>
                <div>
                  <Label style={{ color: '#94A3B8' }}>Prize Pool</Label>
                  <p style={{ color: '#F8FAFC' }}>{formatAmount(selectedTournament.currentPrizePool)}</p>
                </div>
                <div>
                  <Label style={{ color: '#94A3B8' }}>Players</Label>
                  <p style={{ color: '#F8FAFC' }}>{selectedTournament.currentPlayers}/{selectedTournament.maxPlayers}</p>
                </div>
                <div>
                  <Label style={{ color: '#94A3B8' }}>Starting Chips</Label>
                  <p style={{ color: '#F8FAFC' }}>{formatAmount(selectedTournament.startingChips)}</p>
                </div>
                <div>
                  <Label style={{ color: '#94A3B8' }}>Start Time</Label>
                  <p style={{ color: '#F8FAFC' }}>{new Date(selectedTournament.startTime).toLocaleString()}</p>
                </div>
                <div>
                  <Label style={{ color: '#94A3B8' }}>Registration Start</Label>
                  <p style={{ color: '#F8FAFC' }}>{new Date(selectedTournament.registrationStart).toLocaleString()}</p>
                </div>
                <div>
                  <Label style={{ color: '#94A3B8' }}>Registration End</Label>
                  <p style={{ color: '#F8FAFC' }}>{new Date(selectedTournament.registrationEnd).toLocaleString()}</p>
                </div>
              </div>
              {selectedTournament.description && (
                <div>
                  <Label style={{ color: '#94A3B8' }}>Description</Label>
                  <p style={{ color: '#F8FAFC' }}>{selectedTournament.description}</p>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowViewDialog(false)}
              style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="max-w-md" style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A' }}>
          <DialogHeader>
            <DialogTitle style={{ color: '#DC2626' }}>Delete Tournament</DialogTitle>
            <DialogDescription style={{ color: '#94A3B8' }}>
              Are you sure you want to delete "{selectedTournament?.name}"? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowDeleteDialog(false)}
              style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleDeleteConfirm}
              disabled={submitting}
              style={{ backgroundColor: '#DC2626', color: '#F8FAFC' }}
            >
              {submitting ? 'Deleting...' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default function TournamentsPage() {
  return (
    <ToastProvider>
      <TournamentsPageContent />
    </ToastProvider>
  )
}

