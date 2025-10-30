"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart3 } from "lucide-react"

export default function ReportsPage() {
  return (
    <div className="w-full max-w-none overflow-x-hidden min-h-screen">
      <header className="bg-gray-800 border-b border-gray-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-yellow-400">Reports</h1>
            <p className="text-gray-400 text-sm mt-1">View comprehensive reports and analytics</p>
          </div>
        </div>
      </header>

      <main className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="flex items-center text-white">
                <BarChart3 className="w-5 h-5 mr-2" />
                Revenue Report
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-400">Generate revenue reports by date range</p>
            </CardContent>
          </Card>
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="flex items-center text-white">
                <BarChart3 className="w-5 h-5 mr-2" />
                Player Report
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-400">View player activity and statistics</p>
            </CardContent>
          </Card>
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="flex items-center text-white">
                <BarChart3 className="w-5 h-5 mr-2" />
                Table Report
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-400">Analyze table performance and occupancy</p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}

