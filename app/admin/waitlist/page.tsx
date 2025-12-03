"use client"

import { useState, useEffect } from "react"
import { Users, Clock, CheckCircle, Table as TableIcon, Mail, Phone, Dice5, DollarSign, Hourglass } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ToastProvider, useToast } from "@/components/ui/toast"
import { dashboardApi } from "@/lib/api"
import { SearchBar, FilterDropdown, TabNavigation, LoadingSpinner, EmptyState } from "@/components/common"

// Mock data for waitlist - matching the image
const mockWaitlist = [
  { 
    id: '1', 
    player_name: 'Pras Shet', 
    alias: 'Chiku',
    email: 'shettyprasidh@gmail.com', 
    phone: '9900077077',
    game_type: "Texas Hold'em",
    buy_in_min: 1000,
    buy_in_max: 10000,
    session_time: '1590h 35m',
    status: 'waiting',
    position: 1
  },
  { 
    id: '2', 
    player_name: 'itshakr verifiedr', 
    alias: 'itshakverified',
    email: 'itshakverifiedr@gmail.com', 
    phone: '8888823412',
    game_type: "Texas Hold'em",
    buy_in_min: 1000,
    buy_in_max: 10000,
    session_time: '1590h 35m',
    status: 'waiting',
    position: 2
  },
  { 
    id: '3', 
    player_name: 'Player 48', 
    alias: '0',
    email: 'galyxisworkhub@gmail.com', 
    phone: '9999999999',
    game_type: "Texas Hold'em",
    buy_in_min: 1000,
    buy_in_max: 10000,
    session_time: '464h 55m',
    status: 'waiting',
    position: 3
  },
]

interface WaitlistEntry {
  id: string
  player_name: string
  alias: string
  email: string
  phone: string
  game_type: string
  buy_in_min: number
  buy_in_max: number
  session_time: string
  status: 'waiting' | 'seated' | 'available'
  position: number
}

function WaitlistPageContent() {
  const { showToast } = useToast()
  const [waitlist, setWaitlist] = useState<WaitlistEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [gameFilter, setGameFilter] = useState<string>('all')
  const [activeTab, setActiveTab] = useState<'total' | 'waiting' | 'seated' | 'available'>('total')

  useEffect(() => {
    fetchWaitlist()
  }, [activeTab])

  const fetchWaitlist = async () => {
    setLoading(true)
    try {
      // Try to fetch from API, but fall back to mock data if endpoint doesn't exist
      const waitlistData = await dashboardApi.getWaitlist({ 
        status: activeTab === 'total' ? undefined : activeTab,
        limit: 100 
      })
      if (Array.isArray(waitlistData) && waitlistData.length > 0) {
        setWaitlist(waitlistData)
      } else {
        // If API returns empty array or invalid data, use mock data
        setWaitlist(mockWaitlist)
      }
    } catch (error: any) {
      // API endpoint doesn't exist yet (404) or other error - use mock data
      // This is expected during development when backend endpoints are not yet implemented
      if (error.is404 || error.message?.includes('404') || error.message?.includes('Cannot GET')) {
        // Silently use mock data for 404 errors (endpoint not implemented)
        // No need to log or show error - this is expected
      } else {
        console.warn('Failed to fetch waitlist, using mock data:', error.message)
      }
      setWaitlist(mockWaitlist)
      // Don't show error toast for missing API endpoints - this is expected during development
    } finally {
      setLoading(false)
    }
  }

  const filteredWaitlist = waitlist.filter(entry => {
    const matchesSearch = !searchQuery || 
      entry.player_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      entry.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      entry.phone.includes(searchQuery)
    
    const matchesGame = gameFilter === 'all' || entry.game_type === gameFilter
    
    let matchesTab = true
    if (activeTab === 'waiting') matchesTab = entry.status === 'waiting'
    else if (activeTab === 'seated') matchesTab = entry.status === 'seated'
    else if (activeTab === 'available') matchesTab = entry.status === 'available'
    
    return matchesSearch && matchesGame && matchesTab
  })

  const stats = {
    total: waitlist.length,
    waiting: waitlist.filter(w => w.status === 'waiting').length,
    seated: waitlist.filter(w => w.status === 'seated').length,
    available: waitlist.filter(w => w.status === 'available').length,
  }

  return (
    <div className="w-full max-w-none overflow-x-hidden min-h-screen bg-gray-900">
      {/* Header */}
      <div className="bg-gray-900 px-6 py-6 border-b" style={{ borderColor: '#2A2A2A' }}>
        <h1 className="text-3xl font-bold mb-2" style={{ color: '#F8FAFC' }}>Waitlist Management</h1>
        <p className="text-sm" style={{ color: '#94A3B8' }}>Monitor and manage player queue for table assignments</p>
      </div>

      <main className="p-6">
        {/* Search and Global Filters */}
        <Card style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A', borderWidth: '2px', marginBottom: '24px' }}>
          <CardContent className="p-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <SearchBar
                  value={searchQuery}
                  onChange={setSearchQuery}
                  placeholder="Search by player name, email, or phone..."
                />
              </div>
              <FilterDropdown
                label="Game"
                value={gameFilter}
                onChange={setGameFilter}
                options={[
                  { value: 'all', label: 'All Games' },
                  { value: "Texas Hold'em", label: "Texas Hold'em" },
                  { value: 'Pot Limit Omaha', label: 'Pot Limit Omaha' },
                  { value: 'Short Deck', label: 'Short Deck' }
                ]}
                placeholder="All Games"
              />
            </div>
          </CardContent>
        </Card>

        {/* Status Tabs */}
        <TabNavigation
          tabs={[
            { id: 'total', label: 'Total', count: stats.total, icon: <Users className="w-5 h-5" /> },
            { id: 'waiting', label: 'Waiting', count: stats.waiting, icon: <Clock className="w-5 h-5" /> },
            { id: 'seated', label: 'Seated', count: stats.seated, icon: <CheckCircle className="w-5 h-5" /> },
            { id: 'available', label: 'Available', count: stats.available, icon: <Users className="w-5 h-5" /> }
          ]}
          activeTab={activeTab}
          onTabChange={(tabId) => setActiveTab(tabId as any)}
          className="mb-6"
        />

        {/* Player List */}
        <div className="space-y-4 mb-6">
          {loading ? (
            <LoadingSpinner size="md" className="py-12" />
          ) : filteredWaitlist.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No waitlist entries found"
            />
          ) : (
            filteredWaitlist.map((entry) => (
              <Card 
                key={entry.id} 
                style={{ 
                  backgroundColor: '#13161B', 
                  borderColor: '#2A2A2A', 
                  borderWidth: '2px',
                  borderRadius: '8px'
                }}
              >
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    {/* Left: Position and Player Info */}
                    <div className="flex items-start space-x-4 flex-1">
                      <div 
                        className="w-12 h-12 rounded-lg flex items-center justify-center font-bold text-lg flex-shrink-0"
                        style={{ backgroundColor: '#D4AA5A', color: '#F8FAFC' }}
                      >
                        #{entry.position}
                      </div>
                      <div className="flex-1">
                        <h3 className="text-xl font-semibold mb-1" style={{ color: '#F8FAFC' }}>
                          {entry.player_name}
                        </h3>
                        <p className="text-sm mb-3" style={{ color: '#94A3B8' }}>
                          ({entry.alias})
                        </p>
                        <div className="space-y-1">
                          <div className="flex items-center space-x-2 text-sm">
                            <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                            <Mail className="w-3 h-3" style={{ color: '#94A3B8' }} />
                            <span style={{ color: '#94A3B8' }}>{entry.email}</span>
                          </div>
                          <div className="flex items-center space-x-2 text-sm">
                            <div className="w-2 h-2 rounded-full bg-green-500"></div>
                            <Phone className="w-3 h-3" style={{ color: '#94A3B8' }} />
                            <span style={{ color: '#94A3B8' }}>{entry.phone}</span>
                          </div>
                          <div className="flex items-center space-x-2 text-sm">
                            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: '#8B5CF6' }}></div>
                            <Dice5 className="w-3 h-3" style={{ color: '#94A3B8' }} />
                            <span style={{ color: '#94A3B8' }}>{entry.game_type}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Right: Game Details and Status */}
                    <div className="flex items-start space-x-6">
                      <div className="space-y-1 text-right">
                        <div className="flex items-center space-x-2 text-sm">
                          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: '#F59E0B' }}></div>
                          <DollarSign className="w-3 h-3" style={{ color: '#10B981' }} />
                          <span style={{ color: '#10B981' }}>
                            ₹{entry.buy_in_min.toLocaleString()} - ₹{entry.buy_in_max.toLocaleString()}
                          </span>
                        </div>
                        <div className="flex items-center space-x-2 text-sm">
                          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: '#F59E0B' }}></div>
                          <Clock className="w-3 h-3" style={{ color: '#3B82F6' }} />
                          <span style={{ color: '#3B82F6' }}>{entry.session_time}</span>
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        className="bg-gray-700 border-gray-600 text-gray-200 hover:bg-gray-600"
                      >
                        <Hourglass className="w-4 h-4 mr-2" />
                        Waiting
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {/* Assign Table Button - Only show if there are waiting players */}
        {filteredWaitlist.filter(e => e.status === 'waiting').length > 0 && (
          <div className="flex justify-center mt-6">
            <Button
              className="bg-green-600 hover:bg-green-700 text-white px-8 py-6 text-lg"
              onClick={() => {
                // This would open a dialog to assign multiple players to tables
                showToast('info', 'Table assignment feature - Select players and assign to tables')
              }}
            >
              <TableIcon className="w-5 h-5 mr-2" />
              Assign Table
            </Button>
          </div>
        )}
      </main>
    </div>
  )
}

export default function WaitlistPage() {
  return (
    <ToastProvider>
      <WaitlistPageContent />
    </ToastProvider>
  )
}
