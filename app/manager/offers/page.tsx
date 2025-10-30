"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Table as TableComponent, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Gift, Eye, Edit, Trash2, Play, Pause } from "lucide-react"

const mockOffers = [
  { id: '1', title: 'Welcome Bonus', description: '100% bonus on first deposit', offer_type: 'banner', target_audience: 'all', status: 'active', priority: 10, end_date: '2024-12-31' },
  { id: '2', title: 'Weekend Special', description: 'Special tournament this weekend', offer_type: 'popup', target_audience: 'verified_players', status: 'active', priority: 5, end_date: '2024-01-31' },
]

export default function OffersPage() {
  return (
    <div className="w-full max-w-none overflow-x-hidden min-h-screen">
      <header className="bg-gray-800 border-b border-gray-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-green-400">Offers Management</h1>
            <p className="text-gray-400 text-sm mt-1">Manage promotional offers and campaigns</p>
          </div>
        </div>
      </header>

      <main className="p-6">
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="flex items-center text-white">
              <Gift className="w-5 h-5 mr-2" />
              Active Offers
            </CardTitle>
          </CardHeader>
          <CardContent>
            <TableComponent>
              <TableHeader>
                <TableRow className="border-gray-700">
                  <TableHead className="text-gray-400">Title</TableHead>
                  <TableHead className="text-gray-400">Type</TableHead>
                  <TableHead className="text-gray-400">Target</TableHead>
                  <TableHead className="text-gray-400">Priority</TableHead>
                  <TableHead className="text-gray-400">Status</TableHead>
                  <TableHead className="text-gray-400">End Date</TableHead>
                  <TableHead className="text-gray-400">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockOffers.map((offer) => (
                  <TableRow key={offer.id} className="border-gray-700">
                    <TableCell className="font-medium">{offer.title}</TableCell>
                    <TableCell>
                      <Badge className="bg-purple-600">{offer.offer_type}</Badge>
                    </TableCell>
                    <TableCell className="text-gray-400">{offer.target_audience.replace('_', ' ')}</TableCell>
                    <TableCell>{offer.priority}</TableCell>
                    <TableCell>
                      <Badge className={offer.status === 'active' ? 'bg-green-600' : 'bg-gray-600'}>
                        {offer.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-gray-400">{new Date(offer.end_date).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Button variant="ghost" size="icon" className="text-green-400 hover:text-green-300">
                          <Eye className="w-4 h-4" />
                        </Button>
                        {offer.status === 'active' ? (
                          <Button variant="ghost" size="icon" className="text-yellow-400 hover:text-yellow-300">
                            <Pause className="w-4 h-4" />
                          </Button>
                        ) : (
                          <Button variant="ghost" size="icon" className="text-green-400 hover:text-green-300">
                            <Play className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </TableComponent>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}

