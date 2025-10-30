"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Table as TableComponent, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { UtensilsCrossed, Plus, Package, ShoppingBag } from "lucide-react"

const mockMenuItems = [
  { id: 1, name: 'Coffee', price: 150, category: 'Beverage', quantity: 50, is_active: true },
  { id: 2, name: 'Pizza', price: 500, category: 'Food', quantity: 20, is_active: true },
  { id: 3, name: 'Burger', price: 350, category: 'Food', quantity: 15, is_active: false },
]

const mockOrders = [
  { id: 1, player_name: 'John Player', items: 'Coffee x2', total: 300, status: 'pending', created_at: '2024-01-20 10:30' },
  { id: 2, player_name: 'Jane Player', items: 'Pizza x1', total: 500, status: 'preparing', created_at: '2024-01-20 11:00' },
]

export default function FnBPortalPage() {
  return (
    <div className="w-full max-w-none overflow-x-hidden min-h-screen">
      <header className="bg-gray-800 border-b border-gray-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-yellow-400">F & B Portal</h1>
            <p className="text-gray-400 text-sm mt-1">Manage food and beverage menu and orders</p>
          </div>
          <Button className="bg-yellow-600 hover:bg-yellow-700 text-gray-900">
            <Plus className="w-4 h-4 mr-2" />
            Add Item
          </Button>
        </div>
      </header>

      <main className="p-6 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-gradient-to-br from-orange-600 to-orange-700 border-0">
            <CardContent className="p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm opacity-90">Total Items</p>
                  <p className="text-3xl font-bold">{mockMenuItems.length}</p>
                </div>
                <Package className="w-8 h-8 opacity-80" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-green-600 to-green-700 border-0">
            <CardContent className="p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm opacity-90">Active Items</p>
                  <p className="text-3xl font-bold">{mockMenuItems.filter(i => i.is_active).length}</p>
                </div>
                <UtensilsCrossed className="w-8 h-8 opacity-80" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-blue-600 to-blue-700 border-0">
            <CardContent className="p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm opacity-90">Pending Orders</p>
                  <p className="text-3xl font-bold">{mockOrders.filter(o => o.status === 'pending').length}</p>
                </div>
                <ShoppingBag className="w-8 h-8 opacity-80" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Menu Items */}
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="flex items-center text-white">
              <UtensilsCrossed className="w-5 h-5 mr-2" />
              Menu Items
            </CardTitle>
          </CardHeader>
          <CardContent>
            <TableComponent>
              <TableHeader>
                <TableRow className="border-gray-700">
                  <TableHead className="text-gray-400">Name</TableHead>
                  <TableHead className="text-gray-400">Category</TableHead>
                  <TableHead className="text-gray-400">Price</TableHead>
                  <TableHead className="text-gray-400">Quantity</TableHead>
                  <TableHead className="text-gray-400">Status</TableHead>
                  <TableHead className="text-gray-400">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockMenuItems.map((item) => (
                  <TableRow key={item.id} className="border-gray-700">
                    <TableCell className="font-medium">{item.name}</TableCell>
                    <TableCell>{item.category}</TableCell>
                    <TableCell>₹{item.price}</TableCell>
                    <TableCell>{item.quantity}</TableCell>
                    <TableCell>
                      <Badge className={item.is_active ? 'bg-green-600' : 'bg-red-600'}>
                        {item.is_active ? 'Active' : 'Inactive'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="sm" className="text-yellow-400 hover:text-yellow-300">
                        Edit
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </TableComponent>
          </CardContent>
        </Card>

        {/* Orders */}
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="flex items-center text-white">
              <ShoppingBag className="w-5 h-5 mr-2" />
              Recent Orders
            </CardTitle>
          </CardHeader>
          <CardContent>
            <TableComponent>
              <TableHeader>
                <TableRow className="border-gray-700">
                  <TableHead className="text-gray-400">Order ID</TableHead>
                  <TableHead className="text-gray-400">Player</TableHead>
                  <TableHead className="text-gray-400">Items</TableHead>
                  <TableHead className="text-gray-400">Total</TableHead>
                  <TableHead className="text-gray-400">Status</TableHead>
                  <TableHead className="text-gray-400">Time</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockOrders.map((order) => (
                  <TableRow key={order.id} className="border-gray-700">
                    <TableCell className="font-medium">#{order.id}</TableCell>
                    <TableCell>{order.player_name}</TableCell>
                    <TableCell>{order.items}</TableCell>
                    <TableCell>₹{order.total}</TableCell>
                    <TableCell>
                      <Badge
                        className={
                          order.status === 'completed'
                            ? 'bg-green-600'
                            : order.status === 'preparing'
                            ? 'bg-yellow-600'
                            : 'bg-red-600'
                        }
                      >
                        {order.status}
                      </Badge>
                    </TableCell>
                    <TableCell>{order.created_at}</TableCell>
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

