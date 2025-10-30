"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart3 } from "lucide-react"

const reports = [
  { id: 'RPT-001', title: 'Daily Sales', value: 8450 },
  { id: 'RPT-002', title: 'Orders Completed', value: 23 },
  { id: 'RPT-003', title: 'Pending Orders', value: 5 },
]

export default function FnBReportsPage() {
  return (
    <div className="p-6 min-h-screen">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-yellow-400">F&B Reports</h1>
        <p className="text-gray-400">Overview of daily KPIs</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {reports.map(r => (
          <Card key={r.id} className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2"><BarChart3 className="w-5 h-5" /> {r.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">{r.title.includes('Sales') ? `₹${r.value.toLocaleString()}` : r.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}


