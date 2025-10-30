"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Table as TableComponent, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Gift, Plus, Edit, Trash2, Play, Pause, Eye } from "lucide-react"

const mockOffers = [
  { id: '1', title: 'Welcome Bonus', description: '100% bonus on first deposit', offer_type: 'banner', target_audience: 'all', status: 'active', priority: 10, end_date: '2024-12-31' },
  { id: '2', title: 'Weekend Special', description: 'Special tournament this weekend', offer_type: 'popup', target_audience: 'verified_players', status: 'active', priority: 5, end_date: '2024-01-31' },
  { id: '3', title: 'VIP Exclusive', description: 'VIP players only offer', offer_type: 'notification', target_audience: 'vip_players', status: 'inactive', priority: 20, end_date: '2024-12-31' },
]

export default function OffersPage() {
  return (
    <div className="w-full max-w-none overflow-x-hidden min-h-screen">
      <header className="bg-gray-800 border-b border-gray-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-blue-400">Offers Management</h1>
            <p className="text-gray-400 text-sm mt-1">Manage promotional offers and campaigns</p>
          </div>
          <Dialog>
            <DialogTrigger asChild>
              <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                <Plus className="w-4 h-4 mr-2" />
                Create Offer
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-gray-800 border-gray-700">
              <DialogHeader>
                <DialogTitle className="text-white">Create New Offer</DialogTitle>
                <DialogDescription className="text-gray-400">
                  Create a new promotional offer for players
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="offer-title" className="text-gray-300">Title</Label>
                  <Input id="offer-title" placeholder="Offer title" className="bg-gray-700 border-gray-600 text-gray-200" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="offer-description" className="text-gray-300">Description</Label>
                  <Textarea id="offer-description" placeholder="Offer description" className="bg-gray-700 border-gray-600 text-gray-200" rows={3} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="offer-type" className="text-gray-300">Offer Type</Label>
                  <Select>
                    <SelectTrigger className="bg-gray-700 border-gray-600 text-gray-200">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-800 border-gray-700">
                      <SelectItem value="banner">Banner</SelectItem>
                      <SelectItem value="popup">Popup</SelectItem>
                      <SelectItem value="notification">Notification</SelectItem>
                      <SelectItem value="video">Video</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="offer-audience" className="text-gray-300">Target Audience</Label>
                  <Select>
                    <SelectTrigger className="bg-gray-700 border-gray-600 text-gray-200">
                      <SelectValue placeholder="Select audience" />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-800 border-gray-700">
                      <SelectItem value="all">All Players</SelectItem>
                      <SelectItem value="new_players">New Players</SelectItem>
                      <SelectItem value="verified_players">Verified Players</SelectItem>
                      <SelectItem value="vip_players">VIP Players</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" className="bg-gray-700 border-gray-600 text-gray-200 hover:bg-gray-600">Cancel</Button>
                <Button className="bg-blue-600 hover:bg-blue-700 text-white">Create Offer</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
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
                        <Button variant="ghost" size="icon" className="text-blue-400 hover:text-blue-300">
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="text-blue-400 hover:text-blue-300">
                          <Edit className="w-4 h-4" />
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
                        <Button variant="ghost" size="icon" className="text-red-400 hover:text-red-300">
                          <Trash2 className="w-4 h-4" />
                        </Button>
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

