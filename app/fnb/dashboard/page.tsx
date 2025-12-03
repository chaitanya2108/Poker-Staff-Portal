"use client"

import { UtensilsCrossed, MessageCircle, Package, Receipt, BarChart3, TrendingUp, Clock, AlertTriangle } from "lucide-react"
import { DashboardHeader, StatCard, RequestCard } from "@/components/dashboard"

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

  const getOrderStatusColor = (status: string): "green" | "gold" | "red" => {
    switch (status) {
      case 'ready':
      case 'completed':
        return 'green'
      case 'preparing':
        return 'green'
      case 'pending':
        return 'gold'
      default:
        return 'gold'
    }
  }

  const getStockStatusColor = (status: string): "green" | "gold" | "red" => {
    switch (status) {
      case 'critical':
      case 'warning':
        return 'red'
      case 'low':
        return 'gold'
      default:
        return 'gold'
    }
  }

  const orderItems = recentOrders.map(order => ({
    id: order.id,
    title: `${order.id} - ${order.player}`,
    subtitle: order.items,
    metadata: `₹${order.total}`,
    status: order.status,
    statusColor: getOrderStatusColor(order.status),
    customContent: (
      <div className="mt-2">
        <span className="font-bold" style={{ color: '#F8FAFC' }}>₹{order.total}</span>
      </div>
    )
  }))

  const stockItems = lowStockAlerts.map((item, index) => ({
    id: index,
    title: item.item,
    subtitle: `Current: ${item.currentStock} | Min: ${item.minStock}`,
    status: item.status,
    statusColor: getStockStatusColor(item.status)
  }))

  return (
    <div className="w-full max-w-none overflow-x-hidden min-h-screen">
      <DashboardHeader
        title="F&B Manager Dashboard"
        description="Food & Beverage Operations Overview"
        notificationCount={fnbOverview.pendingOrders}
      />

      <main className="p-6 space-y-6">
        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Today's Orders"
            value={fnbOverview.todaysOrders}
            description="+15% from yesterday"
            icon={UtensilsCrossed}
            variant="gold"
          />
          <StatCard
            title="Today's Revenue"
            value={`₹${fnbOverview.todaysRevenue.toLocaleString()}`}
            description="+8% from yesterday"
            icon={BarChart3}
            variant="green"
          />
          <StatCard
            title="Active Chats"
            value={fnbOverview.activeChats}
            description="Players need assistance"
            icon={MessageCircle}
            variant="green-bright"
          />
          <StatCard
            title="Low Stock Alerts"
            value={fnbOverview.lowStockItems}
            description="Items need restocking"
            icon={AlertTriangle}
            variant="red"
          />
        </div>

        {/* Recent Orders and Inventory Alerts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <RequestCard
            title="Recent Orders"
            icon={Clock}
            items={orderItems}
            emptyMessage="No recent orders"
          />
          <RequestCard
            title="Inventory Alerts"
            icon={Package}
            items={stockItems}
            badgeCount={lowStockAlerts.length}
            emptyMessage="No stock alerts"
          />
        </div>
      </main>
    </div>
  )
}
