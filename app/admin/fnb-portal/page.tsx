"use client"

import { useState, useEffect } from "react"
import { UtensilsCrossed, Plus, Package, ShoppingBag, Edit, Trash2, Target, AlertCircle, Clock, CheckCircle, DollarSign, TrendingUp, FileCheck } from "lucide-react"
import { StaffManagementHeader } from "@/components/staff"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table as TableComponent, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { ToastProvider, useToast } from "@/components/ui/toast"

// Mock data - same structure as super-admin
const mockMenuItems = [
  { id: '1', name: 'Coffee', price: 150, category: 'Beverage', quantity: 50, isActive: true },
  { id: '2', name: 'Pizza', price: 500, category: 'Food', quantity: 20, isActive: true },
  { id: '3', name: 'Burger', price: 350, category: 'Food', quantity: 15, isActive: false },
]

const mockAds = [
  { id: '1', title: 'Happy Hour', description: '50% off on all beverages', imageUrl: 'https://via.placeholder.com/400x200?text=Happy+Hour', isActive: true, discountPercentage: 50 },
  { id: '2', title: 'Weekend Special', description: 'Buy 2 Get 1 Free', imageUrl: 'https://via.placeholder.com/400x200?text=Weekend+Special', isActive: true },
]

const mockOrders = [
  { id: '1', playerName: 'John Player', tableName: 'Table 1', items_string: 'Coffee x2, Pizza x1', total: 800, status: 'pending', createdAt: '2024-01-20 10:30' },
  { id: '2', playerName: 'Jane Player', tableName: 'Table 2', items_string: 'Burger x1', total: 350, status: 'preparing', createdAt: '2024-01-20 11:00' },
  { id: '3', playerName: 'Bob Player', tableName: 'Table 3', items_string: 'Coffee x1', total: 150, status: 'completed', createdAt: '2024-01-20 09:00' },
]

interface MenuItem {
  id: string
  name: string
  price: number | string
  category: string
  quantity: number
  isActive?: boolean
  is_active?: boolean
  description?: string
  imageUrl?: string
}

interface Ad {
  id: string
  title: string
  description: string
  imageUrl?: string
  image?: string
  isActive?: boolean
  is_active?: boolean
  discountPercentage?: number
  validFrom?: string
  validUntil?: string
}

interface Order {
  id: string
  playerName?: string
  player_name?: string
  tableName?: string
  items_string?: string
  total: number | string
  status: 'pending' | 'preparing' | 'ready' | 'completed' | 'cancelled'
  createdAt?: string
}

function FnBPortalPageContent() {
  const { showToast } = useToast()
  const [menuItems, setMenuItems] = useState<MenuItem[]>([])
  const [ads, setAds] = useState<Ad[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'menu' | 'ads' | 'orders'>('orders')
  const [showAddItemDialog, setShowAddItemDialog] = useState(false)
  const [showAddAdDialog, setShowAddAdDialog] = useState(false)
  const [itemForm, setItemForm] = useState({
    name: '',
    price: '',
    category: 'Food',
    quantity: '',
    description: '',
    isActive: true
  })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    setTimeout(() => {
      setMenuItems(mockMenuItems)
      setAds(mockAds)
      setOrders(mockOrders)
      setLoading(false)
    }, 500)
  }

  const handleAddItem = () => {
    setItemForm({
      name: '',
      price: '',
      category: 'Food',
      quantity: '',
      description: '',
      isActive: true
    })
    setShowAddItemDialog(true)
  }

  const orderStats = {
    pending: orders.filter(o => o.status === 'pending').length,
    preparing: orders.filter(o => o.status === 'preparing').length,
    completed: orders.filter(o => o.status === 'completed').length,
    totalToday: orders.length,
    revenueToday: orders.reduce((sum, o) => {
      const total = typeof o.total === 'string' ? parseFloat(o.total) : o.total
      return sum + (o.status === 'completed' ? total : 0)
    }, 0),
    inProgress: orders.filter(o => o.status === 'pending' || o.status === 'preparing').length,
  }

  const handleCreateItem = () => {
    if (!itemForm.name || !itemForm.price || !itemForm.category || !itemForm.quantity) {
      showToast('error', 'Please fill in all required fields')
      return
    }
    const newItem: MenuItem = {
      id: String(Date.now()),
      name: itemForm.name,
      price: parseFloat(itemForm.price),
      category: itemForm.category,
      quantity: parseInt(itemForm.quantity),
      isActive: itemForm.isActive
    }
    setMenuItems([...menuItems, newItem])
    showToast('success', 'Menu item added successfully')
    setShowAddItemDialog(false)
    setItemForm({ name: '', price: '', category: 'Food', quantity: '', description: '', isActive: true })
  }

  const handleCreateAd = () => {
    const adTitle = (document.getElementById('ad-title') as HTMLInputElement)?.value
    const adDescription = (document.getElementById('ad-description') as HTMLTextAreaElement)?.value
    const adImage = (document.getElementById('ad-image') as HTMLInputElement)?.value
    
    if (!adTitle || !adImage) {
      showToast('error', 'Please fill in title and image URL')
      return
    }
    const newAd: Ad = {
      id: String(Date.now()),
      title: adTitle,
      description: adDescription || '',
      imageUrl: adImage,
      isActive: true
    }
    setAds([...ads, newAd])
    showToast('success', 'Advertisement added successfully')
    setShowAddAdDialog(false)
  }

  const handleDeleteItem = (id: string) => {
    if (confirm('Are you sure you want to delete this item?')) {
      setMenuItems(menuItems.filter(item => item.id !== id))
      showToast('success', 'Menu item deleted successfully')
    }
  }

  const handleUpdateOrderStatus = (orderId: string, newStatus: string) => {
    setOrders(orders.map(order => 
      order.id === orderId ? { ...order, status: newStatus as any } : order
    ))
    showToast('success', 'Order status updated successfully')
  }

  return (
    <div className="w-full max-w-none overflow-x-hidden min-h-screen bg-gray-900">
      <StaffManagementHeader
        title="F and B Portal"
        description="Manage food & beverage items, advertisements, and orders"
      />

      <main className="p-6">
        {/* Tabs */}
        <div className="mb-6">
          <div className="flex space-x-2">
            <button
              onClick={() => setActiveTab('menu')}
              className={`px-6 py-3 rounded-lg font-medium flex items-center space-x-2 transition-colors ${
                activeTab === 'menu'
                  ? 'bg-orange-600 text-white'
                  : 'bg-gray-800 text-white hover:bg-gray-700'
              }`}
            >
              <FileCheck className="w-5 h-5" />
              <span>Menu Management</span>
            </button>
            <button
              onClick={() => setActiveTab('ads')}
              className={`px-6 py-3 rounded-lg font-medium flex items-center space-x-2 transition-colors ${
                activeTab === 'ads'
                  ? 'bg-orange-600 text-white'
                  : 'bg-gray-800 text-white hover:bg-gray-700'
              }`}
            >
              <Target className="w-5 h-5" />
              <span>Advertising/Offers</span>
            </button>
            <button
              onClick={() => setActiveTab('orders')}
              className={`px-6 py-3 rounded-lg font-medium flex items-center space-x-2 transition-colors ${
                activeTab === 'orders'
                  ? 'bg-orange-600 text-white'
                  : 'bg-gray-800 text-white hover:bg-gray-700'
              }`}
            >
              <Package className="w-5 h-5" />
              <span>Orders ({orders.length})</span>
            </button>
          </div>
        </div>

        {/* Menu Management Tab */}
        {activeTab === 'menu' && (
          <Card style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A', borderWidth: '2px' }}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center" style={{ color: '#F8FAFC' }}>
                  <UtensilsCrossed className="w-5 h-5 mr-2" style={{ color: '#D4AA5A' }} />
                  Food & Beverage Items
                </CardTitle>
                <Button
                  className="bg-orange-600 hover:bg-orange-700 text-white"
                  onClick={handleAddItem}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Item
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="text-center py-12" style={{ color: '#F8FAFC' }}>
                  Loading menu items...
                </div>
              ) : menuItems.length === 0 ? (
                <div className="text-center py-12" style={{ color: '#94A3B8' }}>
                  No menu items found
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <TableComponent>
                    <TableHeader>
                      <TableRow style={{ borderBottomColor: '#2A2A2A' }}>
                        <TableHead style={{ color: '#94A3B8' }}>Name</TableHead>
                        <TableHead style={{ color: '#94A3B8' }}>Category</TableHead>
                        <TableHead style={{ color: '#94A3B8' }}>Price</TableHead>
                        <TableHead style={{ color: '#94A3B8' }}>Quantity</TableHead>
                        <TableHead style={{ color: '#94A3B8' }}>Status</TableHead>
                        <TableHead style={{ color: '#94A3B8' }}>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {menuItems.map((item, index) => (
                        <TableRow
                          key={item.id}
                          style={{
                            backgroundColor: index % 2 === 0 ? '#0B0F12' : '#13161B',
                            borderBottomColor: '#2A2A2A'
                          }}
                        >
                          <TableCell className="font-medium" style={{ color: '#F8FAFC' }}>
                            {item.name}
                          </TableCell>
                          <TableCell style={{ color: '#94A3B8' }}>{item.category}</TableCell>
                          <TableCell style={{ color: '#94A3B8' }}>₹{typeof item.price === 'string' ? parseFloat(item.price).toFixed(2) : item.price.toFixed(2)}</TableCell>
                          <TableCell style={{ color: '#94A3B8' }}>{item.quantity}</TableCell>
                          <TableCell>
                            <Badge className={(item.isActive !== false && item.is_active !== false) ? 'bg-green-600 text-white' : 'bg-red-600 text-white'}>
                              {(item.isActive !== false && item.is_active !== false) ? 'Active' : 'Inactive'}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center space-x-2">
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="text-yellow-400 hover:text-yellow-300"
                                onClick={() => showToast('info', 'Edit functionality coming soon')}
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="text-red-400 hover:text-red-300"
                                onClick={() => handleDeleteItem(item.id)}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </TableComponent>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Advertising/Offers Tab */}
        {activeTab === 'ads' && (
          <Card style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A', borderWidth: '2px' }}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center" style={{ color: '#F8FAFC' }}>
                  <Target className="w-5 h-5 mr-2" style={{ color: '#D4AA5A' }} />
                  Advertisements & Offers
                </CardTitle>
                <Button
                  className="bg-orange-600 hover:bg-orange-700 text-white"
                  onClick={() => setShowAddAdDialog(true)}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Advertisement
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {ads.length === 0 ? (
                <div className="text-center py-12" style={{ color: '#94A3B8' }}>
                  No advertisements found
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {ads.map((ad) => (
                    <Card key={ad.id} style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A' }}>
                      <CardContent className="p-4">
                        {(ad.imageUrl || ad.image) && (
                          <img 
                            src={ad.imageUrl || ad.image} 
                            alt={ad.title}
                            className="w-full h-32 object-cover rounded-lg mb-3"
                          />
                        )}
                        <h3 className="font-semibold mb-1" style={{ color: '#F8FAFC' }}>{ad.title}</h3>
                        <p className="text-sm mb-2" style={{ color: '#94A3B8' }}>{ad.description}</p>
                        {ad.discountPercentage && (
                          <p className="text-sm mb-2" style={{ color: '#D4AA5A' }}>
                            {ad.discountPercentage}% Discount
                          </p>
                        )}
                        <Badge className={(ad.isActive !== false && ad.is_active !== false) ? 'bg-green-600 text-white' : 'bg-gray-600 text-white'}>
                          {(ad.isActive !== false && ad.is_active !== false) ? 'Active' : 'Inactive'}
                        </Badge>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Orders Tab - Same structure as super-admin */}
        {activeTab === 'orders' && (
          <>
            {/* Order Status Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <Card style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A', borderWidth: '2px' }}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold text-lg flex items-center" style={{ color: '#EF4444' }}>
                      <AlertCircle className="w-5 h-5 mr-2" />
                      Pending Orders ({orderStats.pending})
                    </h3>
                  </div>
                  {orders.filter(o => o.status === 'pending').length === 0 ? (
                    <p style={{ color: '#94A3B8' }}>No pending orders</p>
                  ) : (
                    <div className="space-y-2">
                      {orders.filter(o => o.status === 'pending').slice(0, 3).map(order => (
                        <div key={order.id} className="p-2 rounded" style={{ backgroundColor: '#0B0F12' }}>
                          <p className="text-sm font-medium" style={{ color: '#F8FAFC' }}>
                            {order.playerName || order.player_name || 'Unknown'}
                          </p>
                          <p className="text-xs" style={{ color: '#94A3B8' }}>
                            {order.items_string || 'No items'}
                          </p>
                          <p className="text-xs" style={{ color: '#94A3B8' }}>
                            ₹{typeof order.total === 'string' ? parseFloat(order.total).toFixed(2) : order.total.toFixed(2)}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
              <Card style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A', borderWidth: '2px' }}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold text-lg flex items-center" style={{ color: '#F59E0B' }}>
                      <Clock className="w-5 h-5 mr-2" />
                      Preparing ({orderStats.preparing})
                    </h3>
                  </div>
                  {orders.filter(o => o.status === 'preparing').length === 0 ? (
                    <p style={{ color: '#94A3B8' }}>No orders being prepared</p>
                  ) : (
                    <div className="space-y-2">
                      {orders.filter(o => o.status === 'preparing').slice(0, 3).map(order => (
                        <div key={order.id} className="p-2 rounded" style={{ backgroundColor: '#0B0F12' }}>
                          <p className="text-sm font-medium" style={{ color: '#F8FAFC' }}>
                            {order.playerName || order.player_name || 'Unknown'}
                          </p>
                          <p className="text-xs" style={{ color: '#94A3B8' }}>
                            {order.items_string || 'No items'}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
              <Card style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A', borderWidth: '2px' }}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold text-lg flex items-center" style={{ color: '#10B981' }}>
                      <CheckCircle className="w-5 h-5 mr-2" />
                      Completed Today ({orderStats.completed})
                    </h3>
                  </div>
                  {orders.filter(o => o.status === 'completed').length === 0 ? (
                    <p style={{ color: '#94A3B8' }}>No completed orders today</p>
                  ) : (
                    <div className="space-y-2">
                      {orders.filter(o => o.status === 'completed').slice(0, 3).map(order => (
                        <div key={order.id} className="p-2 rounded" style={{ backgroundColor: '#0B0F12' }}>
                          <p className="text-sm font-medium" style={{ color: '#F8FAFC' }}>
                            {order.playerName || order.player_name || 'Unknown'}
                          </p>
                          <p className="text-xs" style={{ color: '#94A3B8' }}>
                            ₹{typeof order.total === 'string' ? parseFloat(order.total).toFixed(2) : order.total.toFixed(2)}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Summary Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
              <Card style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A', borderWidth: '2px' }}>
                <CardContent className="p-6 text-center">
                  <Package className="w-8 h-8 mx-auto mb-2" style={{ color: '#3B82F6' }} />
                  <p className="text-3xl font-bold mb-1" style={{ color: '#F8FAFC' }}>{orderStats.totalToday}</p>
                  <p className="text-sm" style={{ color: '#94A3B8' }}>Total Orders Today</p>
                </CardContent>
              </Card>
              <Card style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A', borderWidth: '2px' }}>
                <CardContent className="p-6 text-center">
                  <DollarSign className="w-8 h-8 mx-auto mb-2" style={{ color: '#10B981' }} />
                  <p className="text-3xl font-bold mb-1" style={{ color: '#F8FAFC' }}>₹{orderStats.revenueToday.toFixed(2)}</p>
                  <p className="text-sm" style={{ color: '#94A3B8' }}>Revenue Today</p>
                </CardContent>
              </Card>
              <Card style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A', borderWidth: '2px' }}>
                <CardContent className="p-6 text-center">
                  <Clock className="w-8 h-8 mx-auto mb-2" style={{ color: '#F59E0B' }} />
                  <p className="text-3xl font-bold mb-1" style={{ color: '#F8FAFC' }}>{orderStats.inProgress}</p>
                  <p className="text-sm" style={{ color: '#94A3B8' }}>In Progress</p>
                </CardContent>
              </Card>
              <Card style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A', borderWidth: '2px' }}>
                <CardContent className="p-6 text-center">
                  <CheckCircle className="w-8 h-8 mx-auto mb-2" style={{ color: '#10B981' }} />
                  <p className="text-3xl font-bold mb-1" style={{ color: '#F8FAFC' }}>{orderStats.completed}</p>
                  <p className="text-sm" style={{ color: '#94A3B8' }}>Completed</p>
                </CardContent>
              </Card>
            </div>

            {/* Orders List */}
            <Card style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A', borderWidth: '2px' }}>
              <CardHeader>
                <CardTitle className="flex items-center" style={{ color: '#F8FAFC' }}>
                  <Package className="w-5 h-5 mr-2" style={{ color: '#D4AA5A' }} />
                  All Orders
                </CardTitle>
              </CardHeader>
              <CardContent>
                {orders.length === 0 ? (
                  <div className="text-center py-12" style={{ color: '#94A3B8' }}>
                    No orders found
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <TableComponent>
                      <TableHeader>
                        <TableRow style={{ borderBottomColor: '#2A2A2A' }}>
                          <TableHead style={{ color: '#94A3B8' }}>Order ID</TableHead>
                          <TableHead style={{ color: '#94A3B8' }}>Player</TableHead>
                          <TableHead style={{ color: '#94A3B8' }}>Table</TableHead>
                          <TableHead style={{ color: '#94A3B8' }}>Items</TableHead>
                          <TableHead style={{ color: '#94A3B8' }}>Total</TableHead>
                          <TableHead style={{ color: '#94A3B8' }}>Status</TableHead>
                          <TableHead style={{ color: '#94A3B8' }}>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {orders.map((order, index) => (
                          <TableRow
                            key={order.id}
                            style={{
                              backgroundColor: index % 2 === 0 ? '#0B0F12' : '#13161B',
                              borderBottomColor: '#2A2A2A'
                            }}
                          >
                            <TableCell style={{ color: '#F8FAFC' }}>{order.id.slice(0, 8)}...</TableCell>
                            <TableCell style={{ color: '#F8FAFC' }}>{order.playerName || order.player_name || 'Unknown'}</TableCell>
                            <TableCell style={{ color: '#94A3B8' }}>{order.tableName || 'N/A'}</TableCell>
                            <TableCell style={{ color: '#94A3B8' }}>
                              {order.items_string || 'No items'}
                            </TableCell>
                            <TableCell style={{ color: '#F8FAFC', fontWeight: 600 }}>
                              ₹{typeof order.total === 'string' ? parseFloat(order.total).toFixed(2) : order.total.toFixed(2)}
                            </TableCell>
                            <TableCell>
                              <Badge className={
                                order.status === 'completed' ? 'bg-green-600 text-white' :
                                order.status === 'preparing' ? 'bg-yellow-600 text-white' :
                                order.status === 'ready' ? 'bg-blue-600 text-white' :
                                order.status === 'cancelled' ? 'bg-red-600 text-white' :
                                'bg-gray-600 text-white'
                              }>
                                {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              {order.status !== 'completed' && order.status !== 'cancelled' && (
                                <Select
                                  value={order.status}
                                  onValueChange={(newStatus: any) => handleUpdateOrderStatus(order.id, newStatus)}
                                >
                                  <SelectTrigger className="w-[140px] bg-gray-700 border-gray-600 text-white">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent className="bg-gray-700 border-gray-600">
                                    <SelectItem value="pending" style={{ color: '#F8FAFC' }}>Pending</SelectItem>
                                    <SelectItem value="preparing" style={{ color: '#F8FAFC' }}>Preparing</SelectItem>
                                    <SelectItem value="ready" style={{ color: '#F8FAFC' }}>Ready</SelectItem>
                                    <SelectItem value="completed" style={{ color: '#F8FAFC' }}>Completed</SelectItem>
                                    <SelectItem value="cancelled" style={{ color: '#F8FAFC' }}>Cancelled</SelectItem>
                                  </SelectContent>
                                </Select>
                              )}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </TableComponent>
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </main>

      {/* Add Item Dialog */}
      <Dialog open={showAddItemDialog} onOpenChange={setShowAddItemDialog}>
        <DialogContent className="bg-gray-800 border-gray-700 text-white max-w-md">
          <DialogHeader>
            <DialogTitle style={{ color: '#D4AA5A' }}>Add New Menu Item</DialogTitle>
            <DialogDescription style={{ color: '#94A3B8' }}>
              Create a new menu item
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="item-name" style={{ color: '#F8FAFC' }}>Name *</Label>
              <Input
                id="item-name"
                value={itemForm.name}
                onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })}
                className="bg-gray-700 border-gray-600 text-white"
              />
            </div>
            <div>
              <Label htmlFor="item-category" style={{ color: '#F8FAFC' }}>Category *</Label>
              <Select value={itemForm.category} onValueChange={(value) => setItemForm({ ...itemForm, category: value })}>
                <SelectTrigger className="bg-gray-700 border-gray-600 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-gray-700 border-gray-600">
                  <SelectItem value="Food">Food</SelectItem>
                  <SelectItem value="Beverage">Beverage</SelectItem>
                  <SelectItem value="Snacks">Snacks</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="item-price" style={{ color: '#F8FAFC' }}>Price *</Label>
                <Input
                  id="item-price"
                  type="number"
                  value={itemForm.price}
                  onChange={(e) => setItemForm({ ...itemForm, price: e.target.value })}
                  className="bg-gray-700 border-gray-600 text-white"
                />
              </div>
              <div>
                <Label htmlFor="item-quantity" style={{ color: '#F8FAFC' }}>Quantity</Label>
                <Input
                  id="item-quantity"
                  type="number"
                  value={itemForm.quantity}
                  onChange={(e) => setItemForm({ ...itemForm, quantity: e.target.value })}
                  className="bg-gray-700 border-gray-600 text-white"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowAddItemDialog(false)}
              className="border-gray-600 text-gray-200 hover:bg-gray-700"
            >
              Cancel
            </Button>
            <Button
              onClick={handleCreateItem}
              className="bg-orange-600 hover:bg-orange-700 text-white"
            >
              Create
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Ad Dialog */}
      <Dialog open={showAddAdDialog} onOpenChange={setShowAddAdDialog}>
        <DialogContent className="bg-gray-800 border-gray-700 text-white max-w-md">
          <DialogHeader>
            <DialogTitle style={{ color: '#D4AA5A' }}>Add New Advertisement</DialogTitle>
            <DialogDescription style={{ color: '#94A3B8' }}>
              Create a new advertisement or promotional offer
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="ad-title" style={{ color: '#F8FAFC' }}>Title *</Label>
              <Input
                id="ad-title"
                className="bg-gray-700 border-gray-600 text-white"
                placeholder="Enter ad title"
              />
            </div>
            <div>
              <Label htmlFor="ad-description" style={{ color: '#F8FAFC' }}>Description *</Label>
              <Textarea
                id="ad-description"
                className="bg-gray-700 border-gray-600 text-white"
                placeholder="Enter description"
                rows={3}
              />
            </div>
            <div>
              <Label htmlFor="ad-image" style={{ color: '#F8FAFC' }}>Image URL</Label>
              <Input
                id="ad-image"
                className="bg-gray-700 border-gray-600 text-white"
                placeholder="Enter image URL"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowAddAdDialog(false)}
              className="border-gray-600 text-gray-200 hover:bg-gray-700"
            >
              Cancel
            </Button>
            <Button
              onClick={handleCreateAd}
              className="bg-orange-600 hover:bg-orange-700 text-white"
            >
              Create
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default function FnBPortalPage() {
  return (
    <ToastProvider>
      <FnBPortalPageContent />
    </ToastProvider>
  )
}
