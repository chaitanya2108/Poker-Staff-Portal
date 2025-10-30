"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { UtensilsCrossed, MessageCircle, Package, Receipt, BarChart3, TrendingUp, Clock, CheckCircle, AlertTriangle } from "lucide-react"

export default function FnBDashboardPage() {
  const fnbOverview = {
    todaysOrders: 28,
    pendingOrders: 5,
    completedOrders: 23,
    todaysRevenue: 8450,
    lowStockItems: 3,
    totalMenuItems: 45,
    activeChats: 2,
    totalExpenses: 3200,
  }

  const recentOrders = [
    { id: 'ORD-001', player: 'Vignesh G', items: 'Chicken Biryani, Coca Cola', total: 380, status: 'pending' },
    { id: 'ORD-002', player: 'Yatish G', items: 'Paneer Tikka, Masala Chai', total: 300, status: 'preparing' },
    { id: 'ORD-003', player: 'Demo Player', items: 'Dal Makhani, Naan', total: 260, status: 'ready' }
  ]

  const lowStockAlerts = [
    { item: 'Basmati Rice', currentStock: 5, minStock: 15, status: 'critical' },
    { item: 'Coca Cola', currentStock: 8, minStock: 20, status: 'low' },
    { item: 'Chicken Breast', currentStock: 12, minStock: 10, status: 'warning' }
  ]

  const getOrderStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'preparing': return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'ready': return 'bg-green-100 text-green-800 border-green-200'
      case 'completed': return 'bg-gray-100 text-gray-800 border-gray-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getStockStatusColor = (status: string) => {
    switch (status) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-200'
      case 'low': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'warning': return 'bg-orange-100 text-orange-800 border-orange-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  return (
    <div className="p-6 min-h-screen">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-yellow-400 mb-1">F&B Manager Dashboard</h1>
        <p className="text-gray-400">Food & Beverage Operations Overview</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-200">Today's Orders</CardTitle>
            <UtensilsCrossed className="h-4 w-4 text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{fnbOverview.todaysOrders}</div>
            <p className="text-xs text-gray-400"><TrendingUp className="w-3 h-3 inline mr-1" /> +15% from yesterday</p>
          </CardContent>
        </Card>
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-200">Today's Revenue</CardTitle>
            <BarChart3 className="h-4 w-4 text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">₹{fnbOverview.todaysRevenue.toLocaleString()}</div>
            <p className="text-xs text-gray-400"><TrendingUp className="w-3 h-3 inline mr-1" /> +8% from yesterday</p>
          </CardContent>
        </Card>
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-200">Active Chats</CardTitle>
            <MessageCircle className="h-4 w-4 text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{fnbOverview.activeChats}</div>
            <p className="text-xs text-gray-400">Players need assistance</p>
          </CardContent>
        </Card>
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-200">Low Stock Alerts</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-400">{fnbOverview.lowStockItems}</div>
            <p className="text-xs text-gray-400">Items need restocking</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-white"><Clock className="w-5 h-5" /> Recent Orders</CardTitle>
            <CardDescription className="text-gray-400">Latest food orders from players</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentOrders.map((order) => (
                <div key={order.id} className="flex items-center justify-between p-3 rounded-lg border border-gray-700">
                  <div>
                    <p className="font-medium text-white">{order.id} - {order.player}</p>
                    <p className="text-sm text-gray-400">{order.items}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-white">₹{order.total}</p>
                    <Badge className={getOrderStatusColor(order.status)}>{order.status}</Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-white"><Package className="w-5 h-5" /> Inventory Alerts</CardTitle>
            <CardDescription className="text-gray-400">Items that need attention</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {lowStockAlerts.map((item, index) => (
                <div key={index} className="flex items-center justify-between p-3 rounded-lg border border-gray-700">
                  <div>
                    <p className="font-medium text-white">{item.item}</p>
                    <p className="text-sm text-gray-400">Current: {item.currentStock} | Min: {item.minStock}</p>
                  </div>
                  <Badge className={getStockStatusColor(item.status)}>{item.status}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}


