"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { DollarSign, CheckCircle, XCircle } from "lucide-react"

const mockCreditRequests = [
  { id: '1', players: { full_name: 'John Player' }, amount: 50000, description: 'Credit request', created_at: new Date().toISOString() },
  { id: '2', players: { full_name: 'Jane Player' }, amount: 30000, description: 'Credit request', created_at: new Date(Date.now() - 1800000).toISOString() },
]

export default function CreditPage() {
  return (
    <div className="w-full max-w-none overflow-x-hidden min-h-screen">
      <header className="bg-gray-800 border-b border-gray-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-yellow-400">Credit Management</h1>
            <p className="text-gray-400 text-sm mt-1">Manage player credit requests and approvals</p>
          </div>
        </div>
      </header>

      <main className="p-6">
        <Card className="bg-gray-800 border-gray-700">
          <div className="p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center text-white">
              <DollarSign className="w-5 h-5 mr-2" />
              Credit Approvals
              <span className="ml-auto bg-yellow-600 text-gray-900 text-xs px-2 py-1 rounded-full">
                {mockCreditRequests.length}
              </span>
            </h3>
            <div className="space-y-3">
              {mockCreditRequests.map((request) => (
                <div key={request.id} className="bg-gray-700 p-4 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium">{request.players.full_name}</h4>
                    <span className="text-yellow-400 font-semibold">₹{request.amount}</span>
                  </div>
                  <p className="text-sm text-gray-400 mb-3">
                    {request.description} • {new Date(request.created_at).toLocaleString()}
                  </p>
                  <div className="flex space-x-2">
                    <Button size="sm" className="bg-green-600 hover:bg-green-700 text-white">
                      <CheckCircle className="w-3 h-3 mr-1" />
                      Approve
                    </Button>
                    <Button size="sm" variant="destructive">
                      <XCircle className="w-3 h-3 mr-1" />
                      Reject
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </main>
    </div>
  )
}

