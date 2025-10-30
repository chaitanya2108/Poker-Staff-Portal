"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { FileCheck, CheckCircle, XCircle } from "lucide-react"

const mockKycRequests = [
  { id: "1", full_name: "John Player", email: "john@example.com", created_at: new Date().toISOString() },
  { id: "2", full_name: "Jane Player", email: "jane@example.com", created_at: new Date(Date.now() - 3600000).toISOString() },
  { id: "3", full_name: "Bob Player", email: "bob@example.com", created_at: new Date(Date.now() - 7200000).toISOString() },
]

export default function GREEKYCReview() {
  return (
    <div className="w-full max-w-none overflow-x-hidden min-h-screen">
      <header className="bg-gray-800 border-b border-gray-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-indigo-400">KYC Review</h1>
            <p className="text-gray-400 text-sm mt-1">Review and approve KYC documents</p>
          </div>
        </div>
      </header>

      <main className="p-6">
        <Card className="bg-gray-800 border-gray-700">
          <div className="p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center text-white">
              <FileCheck className="w-5 h-5 mr-2" />
              Pending KYC Requests
              <span className="ml-auto bg-red-600 text-white text-xs px-2 py-1 rounded-full">
                {mockKycRequests.length}
              </span>
            </h3>
            <div className="space-y-3">
              {mockKycRequests.map((request) => (
                <div key={request.id} className="bg-gray-700 p-4 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium">{request.full_name}</h4>
                    <span className="text-yellow-400 text-sm">Pending</span>
                  </div>
                  <div className="text-sm text-gray-300 mb-3">
                    <p>{request.email}</p>
                    <p>Created • {new Date(request.created_at).toLocaleString()}</p>
                  </div>
                  <div className="flex space-x-2">
                    <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700 text-white">
                      View Documents
                    </Button>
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


