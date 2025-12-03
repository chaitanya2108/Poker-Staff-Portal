"use client"

import { useState, useEffect } from "react"
import { Table, Plus, Eye, Edit, Play, XCircle, UserPlus, Clock, Users } from "lucide-react"
import { StaffManagementHeader } from "@/components/staff"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { dashboardApi } from "@/lib/api"
import { ToastProvider, useToast } from "@/components/ui/toast"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import type { Table as TableType } from "@/types/dashboard"

function TablesPageContent() {
  const { showToast } = useToast()
  const [tables, setTables] = useState<TableType[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [showViewDialog, setShowViewDialog] = useState(false)
  const [showAssignDialog, setShowAssignDialog] = useState(false)
  const [selectedTable, setSelectedTable] = useState<TableType | null>(null)
  const [rooms, setRooms] = useState<any[]>([])
  const [dealers, setDealers] = useState<any[]>([])
  const [submitting, setSubmitting] = useState(false)
  const [tableSeatMaps, setTableSeatMaps] = useState<Record<string, any[]>>({})
  const [waitlist, setWaitlist] = useState<any[]>([])
  const [selectedTableForWaitlist, setSelectedTableForWaitlist] = useState<string | null>(null)
  const [assignDealerForm, setAssignDealerForm] = useState({
    dealerId: ''
  })
  const [tableForm, setTableForm] = useState({
    name: '',
    gameType: '',
    smallBlind: '10',
    bigBlind: '20',
    maxSeats: '9',
    minBuyin: '1000',
    maxBuyin: '10000',
    roomId: ''
  })

  // Mock data
  const mockTables: TableType[] = [
    { id: '1', name: 'Table 1', gameType: 'TEXAS_HOLDEM', stakes: '25/50', maxSeats: 9, status: 'OPEN', roomId: 'room1', dealerId: 'dealer1' },
    { id: '2', name: 'Table 2', gameType: 'POT_LIMIT_OMAHA', stakes: '50/100', maxSeats: 9, status: 'OPEN', roomId: 'room1', dealerId: 'dealer2' },
    { id: '3', name: 'Table 3', gameType: 'TEXAS_HOLDEM', stakes: '100/200', maxSeats: 9, status: 'CLOSED', roomId: 'room2', dealerId: null },
    { id: '4', name: 'Table 4', gameType: 'OMAHA', stakes: '25/50', maxSeats: 6, status: 'OPEN', roomId: 'room2', dealerId: 'dealer3' },
    { id: '5', name: 'Table 5', gameType: 'TEXAS_HOLDEM', stakes: '10/20', maxSeats: 9, status: 'OPEN', roomId: 'room1', dealerId: 'dealer1' },
  ]

  const mockRooms = [
    { id: 'room1', name: 'Main Room' },
    { id: 'room2', name: 'VIP Room' },
    { id: 'room3', name: 'High Stakes Room' },
  ]

  const mockDealers = [
    { id: 'dealer1', fullName: 'John Doe', email: 'john@example.com' },
    { id: 'dealer2', fullName: 'Jane Smith', email: 'jane@example.com' },
    { id: 'dealer3', fullName: 'Mike Johnson', email: 'mike@example.com' },
  ]

  const mockSeatMaps: Record<string, any[]> = {
    '1': [
      { seatNumber: 1, status: 'OCCUPIED', playerId: 'p1' },
      { seatNumber: 2, status: 'OCCUPIED', playerId: 'p2' },
      { seatNumber: 3, status: 'OCCUPIED', playerId: 'p3' },
      { seatNumber: 4, status: 'OCCUPIED', playerId: 'p4' },
      { seatNumber: 5, status: 'OCCUPIED', playerId: 'p5' },
      { seatNumber: 6, status: 'OCCUPIED', playerId: 'p6' },
    ],
    '2': [
      { seatNumber: 1, status: 'OCCUPIED', playerId: 'p7' },
      { seatNumber: 2, status: 'OCCUPIED', playerId: 'p8' },
      { seatNumber: 3, status: 'OCCUPIED', playerId: 'p9' },
      { seatNumber: 4, status: 'OCCUPIED', playerId: 'p10' },
    ],
    '3': [],
    '4': [
      { seatNumber: 1, status: 'OCCUPIED', playerId: 'p11' },
      { seatNumber: 2, status: 'OCCUPIED', playerId: 'p12' },
    ],
    '5': [
      { seatNumber: 1, status: 'OCCUPIED', playerId: 'p13' },
      { seatNumber: 2, status: 'OCCUPIED', playerId: 'p14' },
      { seatNumber: 3, status: 'OCCUPIED', playerId: 'p15' },
      { seatNumber: 4, status: 'OCCUPIED', playerId: 'p16' },
      { seatNumber: 5, status: 'OCCUPIED', playerId: 'p17' },
      { seatNumber: 6, status: 'OCCUPIED', playerId: 'p18' },
      { seatNumber: 7, status: 'OCCUPIED', playerId: 'p19' },
    ],
  }

  useEffect(() => {
    // Simulate loading
    setTimeout(() => {
      setTables(mockTables)
      setRooms(mockRooms)
      setDealers(mockDealers)
      setTableSeatMaps(mockSeatMaps)
      setLoading(false)
    }, 500)
  }, [])

  useEffect(() => {
    // Seat maps are already set from mock data
  }, [tables])

  const getCurrentPlayersCount = (tableId: string): number => {
    const seats = tableSeatMaps[tableId] || []
    return seats.filter((seat: any) => seat?.status === 'OCCUPIED').length
  }

  const handleAddTable = () => {
    setTableForm({
      name: '',
      gameType: '',
      smallBlind: '10',
      bigBlind: '20',
      maxSeats: '9',
      minBuyin: '1000',
      maxBuyin: '10000',
      roomId: rooms.length > 0 ? rooms[0].id : ''
    })
    setShowAddDialog(true)
  }

  const handleEditTable = (table: TableType) => {
    const [smallBlind, bigBlind] = table.stakes.split('/')
    setTableForm({
      name: table.name || '',
      gameType: table.gameType,
      smallBlind: smallBlind || '10',
      bigBlind: bigBlind || '20',
      maxSeats: String(table.maxSeats),
      minBuyin: '1000',
      maxBuyin: '10000',
      roomId: table.roomId
    })
    setSelectedTable(table)
    setShowEditDialog(true)
  }

  const handleViewTable = (table: TableType) => {
    setSelectedTable(table)
    setShowViewDialog(true)
    setSelectedTableForWaitlist(table.id)
    // Fetch waitlist for this table
    fetchWaitlist(table.id)
  }

  const handleAssignTable = (table: TableType) => {
    setSelectedTable(table)
    setAssignDealerForm({ dealerId: table.dealerId || '' })
    setShowAssignDialog(true)
  }

  const handleAssignDealerSubmit = async () => {
    if (!selectedTable || !assignDealerForm.dealerId) {
      showToast('error', 'Please select a dealer.')
      return
    }
    setSubmitting(true)
    setTimeout(() => {
      const updatedTables = tables.map(t => 
        t.id === selectedTable.id ? { ...t, dealerId: assignDealerForm.dealerId } : t
      )
      setTables(updatedTables)
      showToast('success', 'Dealer assigned successfully!')
      setShowAssignDialog(false)
      setSubmitting(false)
    }, 300)
  }

  const fetchWaitlist = async (tableId: string) => {
    try {
      // API call to fetch waitlist
      setWaitlist([])
    } catch (error: any) {
      console.error('Failed to fetch waitlist:', error)
      setWaitlist([])
    }
  }

  const handleSubmit = async (isEdit: boolean) => {
    if (!tableForm.gameType || !tableForm.smallBlind || !tableForm.bigBlind || !tableForm.maxSeats || !tableForm.roomId) {
      showToast('error', 'Please fill in all required fields')
      return
    }

    const maxSeats = Number(tableForm.maxSeats)
    if (maxSeats < 2 || maxSeats > 10) {
      showToast('error', 'Maximum seats must be between 2 and 10')
      return
    }

    setSubmitting(true)
    // Simulate API call
    setTimeout(() => {
      const stakes = `${tableForm.smallBlind}/${tableForm.bigBlind}`
      if (isEdit && selectedTable) {
        const updatedTables = tables.map(t => 
          t.id === selectedTable.id 
            ? { ...t, name: tableForm.name || t.name, gameType: tableForm.gameType, stakes, maxSeats, roomId: tableForm.roomId }
            : t
        )
        setTables(updatedTables)
        showToast('success', 'Table updated successfully')
        setShowEditDialog(false)
      } else {
        const newTable: TableType = {
          id: String(Date.now()),
          name: tableForm.name || `Table ${tables.length + 1}`,
          gameType: tableForm.gameType,
          stakes,
          maxSeats,
          status: 'CLOSED',
          roomId: tableForm.roomId,
          dealerId: null,
        }
        setTables([...tables, newTable])
        showToast('success', 'Table created successfully')
        setShowAddDialog(false)
      }
      setTableForm({
        name: '',
        gameType: '',
        smallBlind: '10',
        bigBlind: '20',
        maxSeats: '9',
        minBuyin: '1000',
        maxBuyin: '10000',
        roomId: rooms.length > 0 ? rooms[0].id : ''
      })
      setSubmitting(false)
    }, 500)
  }

  const handleOpenTable = async (table: TableType) => {
    setTimeout(() => {
      const updatedTables = tables.map(t => 
        t.id === table.id ? { ...t, status: 'OPEN' as const } : t
      )
      setTables(updatedTables)
      showToast('success', 'Table opened successfully')
    }, 300)
  }

  const handleCloseTable = async (table: TableType) => {
    setTimeout(() => {
      const updatedTables = tables.map(t => 
        t.id === table.id ? { ...t, status: 'CLOSED' as const } : t
      )
      setTables(updatedTables)
      showToast('success', 'Table closed successfully')
    }, 300)
  }

  const stats = {
    total: tables.length,
    open: tables.filter(t => t.status === 'OPEN').length,
    closed: tables.filter(t => t.status === 'CLOSED').length,
  }

  const getGameTypeDisplay = (gameType: string): string => {
    const gameTypes: Record<string, string> = {
      'TEXAS_HOLDEM': "Texas Hold'em",
      'OMAHA': 'Omaha',
      'POT_LIMIT_OMAHA': "Pot Limit Omaha",
      'SEVEN_CARD_STUD': 'Seven Card Stud',
    }
    return gameTypes[gameType] || gameType
  }

  return (
    <div className="w-full max-w-none overflow-x-hidden h-screen bg-gray-900 flex flex-col">
      <StaffManagementHeader
        title="Cash Tables"
        description="Manage poker tables and configurations"
        actionButton={{
          label: 'Add Table',
          icon: Plus,
          onClick: handleAddTable
        }}
      />

      <main className="flex-1 overflow-hidden p-3 sm:p-4 md:p-6">
        <div className="flex flex-col lg:grid lg:grid-cols-12 gap-3 sm:gap-4 md:gap-6 h-full">
          {/* Tables Grid - Scrollable */}
          <div className="flex-1 lg:col-span-8 xl:col-span-9 flex flex-col overflow-hidden min-h-0">
            {loading ? (
              <div className="flex items-center justify-center h-full">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-400"></div>
              </div>
            ) : tables.length === 0 ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-center px-4" style={{ color: '#94A3B8' }}>
                  <Table className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-4 opacity-50" />
                  <p className="text-base sm:text-lg">No tables found</p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 2xl:grid-cols-3 gap-3 sm:gap-4 md:gap-5 lg:gap-6 overflow-y-auto pr-1 sm:pr-2 pb-2" style={{ maxHeight: '100%', minHeight: 0 }}>
                {tables.map((table) => {
                  const currentPlayers = getCurrentPlayersCount(table.id)
                  const isWaiting = table.status === 'CLOSED'
                  const occupancyRate = currentPlayers / table.maxSeats
                  return (
                    <Card 
                      key={table.id} 
                      className="transition-all duration-300 hover:shadow-lg hover:shadow-yellow-500/10 sm:hover:scale-[1.02] cursor-pointer"
                      style={{ 
                        backgroundColor: '#13161B', 
                        borderColor: table.status === 'OPEN' ? '#10B981' : '#2A2A2A', 
                        borderWidth: '2px', 
                        position: 'relative',
                        boxShadow: table.status === 'OPEN' ? '0 4px 6px -1px rgba(16, 185, 129, 0.1)' : 'none'
                      }}
                    >
                      {/* Status Badge */}
                      <div className="absolute top-2 right-2 sm:top-3 sm:right-3 z-10">
                        <Badge 
                          className={`${table.status === 'OPEN' ? 'bg-green-600 text-white shadow-lg' : 'bg-yellow-600 text-white shadow-lg'} text-[10px] sm:text-xs font-semibold px-1.5 sm:px-2 py-0.5 sm:py-1`}
                        >
                          {table.status === 'OPEN' ? 'Active' : 'Waiting'}
                        </Badge>
                      </div>

                      <CardContent className="p-3 sm:p-4 md:p-5 lg:p-6">
                        {/* Table Name */}
                        <h3 className="text-sm sm:text-base md:text-lg lg:text-xl font-bold mb-2 sm:mb-3 md:mb-4 pr-12 sm:pr-14 md:pr-16" style={{ color: '#F8FAFC' }}>
                          {table.name || `Table ${table.id.slice(0, 8)}`}
                        </h3>

                        {/* Player Count with Visual Indicator */}
                        <div className="text-center mb-3 sm:mb-4 md:mb-5">
                          <div className="relative inline-block w-full max-w-[100px] sm:max-w-[120px] md:max-w-none">
                            <p className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold mb-1" style={{ color: '#D4AA5A' }}>
                              {currentPlayers}/{table.maxSeats}
                            </p>
                            {/* Occupancy Bar */}
                            <div className="w-full h-1 sm:h-1.5 md:h-2 bg-gray-700 rounded-full mt-1 sm:mt-1.5 md:mt-2 overflow-hidden">
                              <div 
                                className="h-full transition-all duration-500 rounded-full"
                                style={{
                                  width: `${(occupancyRate * 100)}%`,
                                  backgroundColor: occupancyRate >= 0.8 ? '#10B981' : occupancyRate >= 0.5 ? '#D4AA5A' : '#64748B'
                                }}
                              />
                            </div>
          </div>
                          <p className="text-[10px] sm:text-xs md:text-sm mt-1 sm:mt-1.5 md:mt-2" style={{ color: '#94A3B8' }}>Players</p>
        </div>

                        {/* Game Details */}
                        <div className="space-y-1.5 sm:space-y-2 md:space-y-2.5 mb-3 sm:mb-4 md:mb-5 p-2 sm:p-2.5 md:p-3 rounded-lg" style={{ backgroundColor: '#0B0F12' }}>
                          <div className="flex justify-between items-center">
                            <span className="text-[10px] sm:text-[11px] md:text-xs lg:text-sm" style={{ color: '#94A3B8' }}>Game:</span>
                            <span className="text-[10px] sm:text-[11px] md:text-xs lg:text-sm font-semibold text-right ml-2" style={{ color: '#F8FAFC' }}>
                              {getGameTypeDisplay(table.gameType)}
                            </span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-[10px] sm:text-[11px] md:text-xs lg:text-sm" style={{ color: '#94A3B8' }}>Stakes:</span>
                            <span className="text-[10px] sm:text-[11px] md:text-xs lg:text-sm font-semibold" style={{ color: '#D4AA5A' }}>
                              ₹{table.stakes}
                      </span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-[10px] sm:text-[11px] md:text-xs lg:text-sm" style={{ color: '#94A3B8' }}>Buy-in:</span>
                            <span className="text-[10px] sm:text-[11px] md:text-xs lg:text-sm font-semibold text-right ml-2" style={{ color: '#F8FAFC' }}>
                              ₹{tableForm.minBuyin} - ₹{tableForm.maxBuyin}
                      </span>
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="space-y-1.5 sm:space-y-2">
                          <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              className="bg-gray-700/50 border-gray-600 text-gray-200 hover:bg-gray-600 hover:text-white transition-colors h-8 sm:h-9 md:h-10 touch-manipulation px-1 sm:px-2 md:px-3"
                              onClick={() => handleViewTable(table)}
                            >
                              <Eye className="w-3.5 h-3.5 sm:w-4 sm:h-4 md:w-4 md:h-4 flex-shrink-0" />
                              <span className="hidden sm:inline ml-1 md:ml-2 text-[10px] sm:text-xs md:text-sm">View</span>
                        </Button>
                            {isWaiting ? (
                              <Button
                                size="sm"
                                className="bg-green-600 hover:bg-green-700 text-white transition-colors h-8 sm:h-9 md:h-10 touch-manipulation px-1 sm:px-2 md:px-3"
                                onClick={() => handleOpenTable(table)}
                              >
                                <Play className="w-3.5 h-3.5 sm:w-4 sm:h-4 md:w-4 md:h-4 flex-shrink-0" />
                                <span className="hidden sm:inline ml-1 md:ml-2 text-[10px] sm:text-xs md:text-sm">Activate</span>
                        </Button>
                            ) : (
                              <Button
                                size="sm"
                                className="bg-orange-600 hover:bg-orange-700 text-white transition-colors h-8 sm:h-9 md:h-10 touch-manipulation px-1 sm:px-2 md:px-3"
                                onClick={() => handleCloseTable(table)}
                              >
                                <XCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4 md:w-4 md:h-4 flex-shrink-0" />
                                <span className="hidden sm:inline ml-1 md:ml-2 text-[10px] sm:text-xs md:text-sm">Close</span>
                          </Button>
                        )}
                          </div>
                          <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              className="bg-gray-700/50 border-gray-600 text-gray-200 hover:bg-gray-600 hover:text-white transition-colors h-8 sm:h-9 md:h-10 touch-manipulation px-1 sm:px-2 md:px-3"
                              onClick={() => handleEditTable(table)}
                            >
                              <Edit className="w-3.5 h-3.5 sm:w-4 sm:h-4 md:w-4 md:h-4 flex-shrink-0" />
                              <span className="hidden sm:inline ml-1 md:ml-2 text-[10px] sm:text-xs md:text-sm">Edit</span>
                            </Button>
                            <Button
                              size="sm"
                              className="bg-yellow-600 hover:bg-yellow-700 text-gray-900 transition-colors font-semibold h-8 sm:h-9 md:h-10 touch-manipulation px-1 sm:px-2 md:px-3"
                              onClick={() => handleAssignTable(table)}
                            >
                              <UserPlus className="w-3.5 h-3.5 sm:w-4 sm:h-4 md:w-4 md:h-4 flex-shrink-0" />
                              <span className="hidden sm:inline ml-1 md:ml-2 text-[10px] sm:text-xs md:text-sm">Assign</span>
                          </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            )}
          </div>

          {/* Waitlist Panel - Fixed Height */}
          <div className="lg:col-span-4 xl:col-span-3 flex flex-col overflow-hidden min-h-0 order-first lg:order-last">
            <Card style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A', borderWidth: '2px' }} className="flex flex-col h-full">
              <CardHeader className="flex-shrink-0 pb-2 sm:pb-3">
                <CardTitle className="flex items-center text-sm sm:text-base md:text-lg lg:text-xl" style={{ color: '#F8FAFC' }}>
                  <Clock className="w-4 h-4 sm:w-5 sm:h-5 mr-1.5 sm:mr-2" style={{ color: '#D4AA5A' }} />
                  <span className="hidden sm:inline">Waitlist</span>
                  <span className="sm:hidden">Wait</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="flex-1 overflow-y-auto min-h-0 p-3 sm:p-4 md:p-6">
                {selectedTableForWaitlist ? (
                  <div>
                    {waitlist.length === 0 ? (
                      <div className="text-center py-8">
                        <Users className="w-16 h-16 mx-auto mb-4" style={{ color: '#64748B' }} />
                        <p className="text-sm" style={{ color: '#94A3B8' }}>No players in waitlist</p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {waitlist.map((player, idx) => (
                          <div key={idx} className="p-3 rounded-lg" style={{ backgroundColor: '#0B0F12' }}>
                            <p className="font-medium" style={{ color: '#F8FAFC' }}>{player.name || 'Player'}</p>
                            <p className="text-sm" style={{ color: '#94A3B8' }}>{player.email || ''}</p>
                          </div>
                ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Users className="w-16 h-16 mx-auto mb-4" style={{ color: '#64748B' }} />
                    <p className="text-sm" style={{ color: '#94A3B8' }}>Select a table to view waitlist</p>
                  </div>
                )}
          </CardContent>
        </Card>
          </div>
        </div>
      </main>

      {/* Add/Edit Table Dialog */}
      <Dialog open={showAddDialog || showEditDialog} onOpenChange={(open) => {
        if (!open) {
          setShowAddDialog(false)
          setShowEditDialog(false)
        }
      }}>
        <DialogContent className="bg-gray-800 border-gray-700 text-white max-w-md">
          <DialogHeader>
            <DialogTitle style={{ color: '#D4AA5A' }}>
              {showEditDialog ? 'Edit Table' : 'Add New Table'}
            </DialogTitle>
            <DialogDescription style={{ color: '#94A3B8' }}>
              {showEditDialog ? 'Update table configuration' : 'Create a new poker table'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="table-name" style={{ color: '#F8FAFC' }}>Table Name (Optional)</Label>
              <Input
                id="table-name"
                value={tableForm.name}
                onChange={(e) => setTableForm({ ...tableForm, name: e.target.value })}
                className="bg-gray-700 border-gray-600 text-white"
                placeholder="Enter table name"
              />
            </div>
            <div>
              <Label htmlFor="table-room" style={{ color: '#F8FAFC' }}>Room *</Label>
              <Select value={tableForm.roomId} onValueChange={(value) => setTableForm({ ...tableForm, roomId: value })}>
                <SelectTrigger className="bg-gray-700 border-gray-600 text-white">
                  <SelectValue placeholder="Select a room" />
                </SelectTrigger>
                <SelectContent className="bg-gray-700 border-gray-600">
                  {rooms.map(room => (
                    <SelectItem key={room.id} value={room.id}>{room.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="table-game-type" style={{ color: '#F8FAFC' }}>Game Type *</Label>
              <Select value={tableForm.gameType} onValueChange={(value) => setTableForm({ ...tableForm, gameType: value })}>
                <SelectTrigger className="bg-gray-700 border-gray-600 text-white">
                  <SelectValue placeholder="Select game type" />
                </SelectTrigger>
                <SelectContent className="bg-gray-700 border-gray-600">
                  <SelectItem value="TEXAS_HOLDEM">Texas Hold'em</SelectItem>
                  <SelectItem value="OMAHA">Omaha</SelectItem>
                  <SelectItem value="POT_LIMIT_OMAHA">Pot Limit Omaha</SelectItem>
                  <SelectItem value="SEVEN_CARD_STUD">Seven Card Stud</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="table-small-blind" style={{ color: '#F8FAFC' }}>Small Blind *</Label>
                <Input
                  id="table-small-blind"
                  type="number"
                  value={tableForm.smallBlind}
                  onChange={(e) => setTableForm({ ...tableForm, smallBlind: e.target.value })}
                  className="bg-gray-700 border-gray-600 text-white"
                  min="1"
                />
              </div>
              <div>
                <Label htmlFor="table-big-blind" style={{ color: '#F8FAFC' }}>Big Blind *</Label>
                <Input
                  id="table-big-blind"
                  type="number"
                  value={tableForm.bigBlind}
                  onChange={(e) => setTableForm({ ...tableForm, bigBlind: e.target.value })}
                  className="bg-gray-700 border-gray-600 text-white"
                  min="1"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="table-max-seats" style={{ color: '#F8FAFC' }}>Max Seats *</Label>
              <Input
                id="table-max-seats"
                type="number"
                value={tableForm.maxSeats}
                onChange={(e) => setTableForm({ ...tableForm, maxSeats: e.target.value })}
                className="bg-gray-700 border-gray-600 text-white"
                min="2"
                max="10"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="table-min-buyin" style={{ color: '#F8FAFC' }}>Min Buy-in</Label>
                <Input
                  id="table-min-buyin"
                  type="number"
                  value={tableForm.minBuyin}
                  onChange={(e) => setTableForm({ ...tableForm, minBuyin: e.target.value })}
                  className="bg-gray-700 border-gray-600 text-white"
                />
              </div>
              <div>
                <Label htmlFor="table-max-buyin" style={{ color: '#F8FAFC' }}>Max Buy-in</Label>
                <Input
                  id="table-max-buyin"
                  type="number"
                  value={tableForm.maxBuyin}
                  onChange={(e) => setTableForm({ ...tableForm, maxBuyin: e.target.value })}
                  className="bg-gray-700 border-gray-600 text-white"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowAddDialog(false)
                setShowEditDialog(false)
              }}
              className="border-gray-600 text-gray-200 hover:bg-gray-700"
            >
              Cancel
            </Button>
            <Button
              onClick={() => handleSubmit(showEditDialog)}
              disabled={submitting}
              className="bg-yellow-600 hover:bg-yellow-700 text-gray-900"
            >
              {submitting ? (showEditDialog ? 'Updating...' : 'Creating...') : (showEditDialog ? 'Update' : 'Create')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Table Dialog */}
      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent className="bg-gray-800 border-gray-700 text-white max-w-md">
          <DialogHeader>
            <DialogTitle style={{ color: '#D4AA5A' }}>
              Table Details - {selectedTable?.name || `Table ${selectedTable?.id.slice(0, 8)}`}
            </DialogTitle>
            <DialogDescription style={{ color: '#94A3B8' }}>
              View table information and configuration
            </DialogDescription>
          </DialogHeader>
          {selectedTable && (
            <div className="space-y-4 py-4">
              <div>
                <p className="text-sm" style={{ color: '#94A3B8' }}>Name</p>
                <p style={{ color: '#F8FAFC' }}>{selectedTable.name || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm" style={{ color: '#94A3B8' }}>Game Type</p>
                <p style={{ color: '#F8FAFC' }}>{getGameTypeDisplay(selectedTable.gameType)}</p>
              </div>
              <div>
                <p className="text-sm" style={{ color: '#94A3B8' }}>Stakes</p>
                <p style={{ color: '#F8FAFC' }}>₹{selectedTable.stakes}</p>
              </div>
              <div>
                <p className="text-sm" style={{ color: '#94A3B8' }}>Max Seats</p>
                <p style={{ color: '#F8FAFC' }}>{selectedTable.maxSeats}</p>
              </div>
              <div>
                <p className="text-sm" style={{ color: '#94A3B8' }}>Status</p>
                <Badge className={selectedTable.status === 'OPEN' ? 'bg-green-600 text-white' : 'bg-yellow-600 text-white'}>
                  {selectedTable.status === 'OPEN' ? 'Active' : 'Waiting'}
                </Badge>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Assign Dealer Dialog */}
      <Dialog open={showAssignDialog} onOpenChange={setShowAssignDialog}>
        <DialogContent className="bg-gray-800 border-gray-700 text-white max-w-md">
          <DialogHeader>
            <DialogTitle style={{ color: '#D4AA5A' }}>Assign Dealer to {selectedTable?.name || 'Table'}</DialogTitle>
            <DialogDescription style={{ color: '#94A3B8' }}>
              Select a dealer to assign to this table.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="assign-dealer" style={{ color: '#F8FAFC' }}>Dealer</Label>
              <Select value={assignDealerForm.dealerId} onValueChange={(value) => setAssignDealerForm({ ...assignDealerForm, dealerId: value })}>
                <SelectTrigger className="bg-gray-700 border-gray-600 text-white">
                  <SelectValue placeholder="Select a dealer" />
                </SelectTrigger>
                <SelectContent className="bg-gray-700 border-gray-600">
                  {dealers.length === 0 ? (
                    <SelectItem value="no-dealers" disabled>No dealers available</SelectItem>
                  ) : (
                    dealers.map(dealer => (
                      <SelectItem key={dealer.id} value={dealer.id}>
                        {dealer.fullName || dealer.full_name || dealer.email}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowAssignDialog(false)}
              className="border-gray-600 text-gray-200 hover:bg-gray-700"
            >
              Cancel
            </Button>
            <Button
              onClick={handleAssignDealerSubmit}
              disabled={submitting || !assignDealerForm.dealerId}
              className="bg-yellow-600 hover:bg-yellow-700 text-gray-900"
            >
              {submitting ? 'Assigning...' : 'Assign Dealer'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default function TablesPage() {
  return (
    <ToastProvider>
      <TablesPageContent />
    </ToastProvider>
  )
}
