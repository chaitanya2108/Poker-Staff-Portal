"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart3, DollarSign, TrendingUp, Users } from "lucide-react"

export default function ReportsPage() {
  return (
    <div className="w-full max-w-none overflow-x-hidden min-h-screen">
      <header className="bg-gray-800 border-b border-gray-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-purple-400">Reports</h1>
            <p className="text-gray-400 text-sm mt-1">View comprehensive financial and transaction reports</p>
          </div>
        </div>
      </header>

      <main className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="flex items-center text-white">
                <BarChart3 className="w-5 h-5 mr-2" />
                Transaction Report
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-400">View all transaction history and analytics</p>
            </CardContent>
          </Card>
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="flex items-center text-white">
                <DollarSign className="w-5 h-5 mr-2" />
                Financial Report
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-400">Generate financial summaries and balances</p>
            </CardContent>
          </Card>
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="flex items-center text-white">
                <Users className="w-5 h-5 mr-2" />
                Player Report
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-400">View player account activity and statistics</p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}

