"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Package, AlertTriangle, CheckCircle } from "lucide-react"

const lowStock = [
  { item: 'Basmati Rice', current: 5, min: 15, status: 'critical' },
  { item: 'Coca Cola', current: 8, min: 20, status: 'low' },
  { item: 'Chicken Breast', current: 12, min: 10, status: 'warning' },
]

const getStockStatusColor = (status: string) => {
  switch (status) {
    case 'critical': return 'bg-red-100 text-red-800 border-red-200'
    case 'low': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
    case 'warning': return 'bg-orange-100 text-orange-800 border-orange-200'
    default: return 'bg-gray-100 text-gray-800 border-gray-200'
  }
}

export default function FnBInventoryPage() {
  return (
    <div className="p-6 min-h-screen">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-yellow-400">Inventory</h1>
        <p className="text-gray-400">Manage F&B stock levels and alerts</p>
      </div>

      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-white"><Package className="w-5 h-5" /> Low Stock Alerts</CardTitle>
          <CardDescription className="text-gray-400">Items that need attention</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {lowStock.map((x, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-lg border border-gray-700">
                <div>
                  <p className="font-medium text-white">{x.item}</p>
                  <p className="text-sm text-gray-400">Current: {x.current} | Min: {x.min}</p>
                </div>
                <Badge className={getStockStatusColor(x.status)}>{x.status}</Badge>
              </div>
            ))}
            {lowStock.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <CheckCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>All items well stocked</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}


