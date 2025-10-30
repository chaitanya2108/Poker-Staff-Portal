"use client"

import { useEffect, useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table as TableIcon, Eye, Users } from "lucide-react"

type TableRecord = {
  id: string | number
  name: string
  status: "active" | "waiting" | "closed" | string
  gameType?: string
  game_type?: string
  maxPlayers?: number
  max_players?: number
  smallBlind?: number
  small_blind?: number
  bigBlind?: number
  big_blind?: number
  minBuyIn?: number
  min_buy_in?: number
  maxBuyIn?: number
  max_buy_in?: number
  currentPlayers?: number
  current_players?: number
}

export default function GRETablesManagement() {
  const [tables, setTables] = useState<TableRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error] = useState<string | null>(null)

  // Mock data for now
  const mockTables: TableRecord[] = [
    { id: 1, name: "Table 1 - Texas Hold'em", status: "active", gameType: "Hold'em", maxPlayers: 9, smallBlind: 50, bigBlind: 100, minBuyIn: 2000, maxBuyIn: 10000, currentPlayers: 7 },
    { id: 2, name: "Table 2 - Pot Limit Omaha", status: "waiting", gameType: "PLO", maxPlayers: 6, smallBlind: 25, bigBlind: 50, minBuyIn: 1000, maxBuyIn: 5000, currentPlayers: 2 },
    { id: 3, name: "Table 3 - High Rollers", status: "active", gameType: "Hold'em", maxPlayers: 9, smallBlind: 500, bigBlind: 1000, minBuyIn: 50000, maxBuyIn: 200000, currentPlayers: 9 },
    { id: 4, name: "Table 4 - Beginners", status: "waiting", gameType: "Hold'em", maxPlayers: 9, smallBlind: 5, bigBlind: 10, minBuyIn: 200, maxBuyIn: 1000, currentPlayers: 1 },
    { id: 5, name: "Table 5 - Midnight Madness", status: "closed", gameType: "PLO", maxPlayers: 6, smallBlind: 100, bigBlind: 200, minBuyIn: 10000, maxBuyIn: 50000, currentPlayers: 0 },
    { id: 6, name: "Table 6 - Turbo", status: "active", gameType: "Hold'em", maxPlayers: 9, smallBlind: 100, bigBlind: 200, minBuyIn: 5000, maxBuyIn: 25000, currentPlayers: 6 },
  ]

  useEffect(() => {
    // Immediately set mock data and stop loading
    setTables(mockTables)
    setLoading(false)
  }, [])

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "active": return "default" as const
      case "waiting": return "secondary" as const
      case "closed": return "destructive" as const
      default: return "secondary" as const
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "text-green-400"
      case "waiting": return "text-yellow-400"
      case "closed": return "text-red-400"
      default: return "text-gray-400"
    }
  }

  if (loading) {
    return (
      <div className="w-full max-w-none overflow-x-hidden">
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-2xl font-bold text-yellow-400">Tables Management</h1>
              <p className="text-gray-400">View-only access to poker table information</p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="bg-gray-800 border-gray-700">
                <CardHeader className="animate-pulse">
                  <div className="h-4 bg-gray-700 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-700 rounded w-1/2"></div>
                </CardHeader>
                <CardContent className="animate-pulse">
                  <div className="h-3 bg-gray-700 rounded mb-2"></div>
                  <div className="h-3 bg-gray-700 rounded w-2/3"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="w-full max-w-none overflow-x-hidden">
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-2xl font-bold text-yellow-400">Tables Management</h1>
              <p className="text-gray-400">View-only access to poker table information</p>
            </div>
          </div>
          <Card className="bg-red-900/20 border-red-500/50">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <TableIcon className="h-12 w-12 text-red-400 mb-4" />
              <h3 className="text-lg font-semibold text-red-300 mb-2">Unable to Load Tables</h3>
              <p className="text-red-400 text-center">{error}</p>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full max-w-none overflow-x-hidden">
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-yellow-400">Tables Management</h1>
            <p className="text-gray-400">View-only access to poker table information</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-sm text-gray-400">
              <span className="text-white font-medium">{tables.length}</span> Total Tables
            </div>
            <div className="text-sm text-gray-400">
              <span className="text-green-400 font-medium">
                {tables.filter(t => (t.status || "").toLowerCase() === 'active').length}
              </span> Active
            </div>
          </div>
        </div>

        {tables.length === 0 ? (
          <Card className="bg-gray-800 border-gray-700">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <TableIcon className="h-12 w-12 text-gray-600 mb-4" />
              <h3 className="text-lg font-semibold text-gray-300 mb-2">No Tables Available</h3>
              <p className="text-gray-400 text-center">There are currently no poker tables configured in the system.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {tables.map((table) => (
              <Card key={table.id} className="bg-gray-800 border-gray-700 hover:border-gray-600 transition-colors">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg text-white flex items-center gap-2">
                      <TableIcon className="h-5 w-5 text-yellow-400" />
                      {table.name}
                    </CardTitle>
                    <Badge variant={getStatusBadgeVariant(String(table.status).toLowerCase())} className="text-xs">
                      {table.status}
                    </Badge>
                  </div>
                  <CardDescription className="text-gray-400">
                    {(table.gameType || table.game_type) ?? '—'} • {(table.maxPlayers || table.max_players) ?? 0} max players
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-gray-400">Small Blind</p>
                      <p className="text-white font-medium">₹{(table.smallBlind ?? table.small_blind) ?? 0}</p>
                    </div>
                    <div>
                      <p className="text-gray-400">Big Blind</p>
                      <p className="text-white font-medium">₹{(table.bigBlind ?? table.big_blind) ?? 0}</p>
                    </div>
                  </div>
                  <div className="text-sm">
                    <p className="text-gray-400">Buy-in Range</p>
                    <p className="text-white font-medium">₹{(table.minBuyIn ?? table.min_buy_in) ?? 0} - ₹{(table.maxBuyIn ?? table.max_buy_in) ?? 0}</p>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-blue-400" />
                      <span className="text-gray-400">Players</span>
                    </div>
                    <span className="text-white font-medium">{(table.currentPlayers ?? table.current_players) ?? 0}/{(table.maxPlayers ?? table.max_players) ?? 0}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm pt-2 border-t border-gray-700">
                    <div className="flex items-center gap-2">
                      <div className={`h-2 w-2 rounded-full ${
                        String(table.status).toLowerCase() === 'active' ? 'bg-green-400' :
                        String(table.status).toLowerCase() === 'waiting' ? 'bg-yellow-400' : 'bg-red-400'
                      }`}></div>
                      <span className={getStatusColor(String(table.status).toLowerCase())}>
                        {String(table.status).toLowerCase() === 'active' ? 'Game Active' :
                         String(table.status).toLowerCase() === 'waiting' ? 'Waiting for Players' : 'Table Closed'}
                      </span>
                    </div>
                    <button
                      onClick={() => window.location.href = `/table/${table.id}`}
                      className="flex items-center gap-1 px-3 py-1 bg-gray-700 hover:bg-gray-600 text-gray-300 rounded text-xs transition-colors"
                    >
                      <Eye className="h-3 w-3" />
                      View
                    </button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <Card className="bg-blue-900/20 border-blue-500/50">
          <CardContent className="flex items-center gap-3 py-3">
            <Eye className="h-5 w-5 text-blue-400" />
            <div>
              <p className="text-blue-300 font-medium">View-Only Access</p>
              <p className="text-blue-400 text-sm">As a Guest Relation Executive, you can view table information but cannot modify table settings or configurations.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}


