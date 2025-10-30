"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Users, UserCheck, XCircle, Clock, FileText, Calendar, UserPlus } from "lucide-react"

const mockEmployees = [
  { id: "s1", fullName: "Amit Sharma", role: "manager", email: "amit@club.com", phone: "+91 90000 00001", isActive: true, createdAt: "2024-05-12" },
  { id: "s2", fullName: "Priya Verma", role: "dealer", email: "priya@club.com", phone: "+91 90000 00002", isActive: true, createdAt: "2024-07-01" },
  { id: "s3", fullName: "Rahul Singh", role: "cashier", email: "rahul@club.com", phone: "+91 90000 00003", isActive: false, createdAt: "2024-02-20" },
  { id: "s4", fullName: "Neha Gupta", role: "gre", email: "neha@club.com", phone: "+91 90000 00004", isActive: true, createdAt: "2024-08-10" },
  { id: "s5", fullName: "Arjun Patel", role: "security", email: "", phone: "", isActive: true, createdAt: "2024-08-20" },
]

export default function HRDashboardPage() {
  const totalEmployees = mockEmployees.length
  const activeEmployees = mockEmployees.filter(e => e.isActive).length
  const inactiveEmployees = totalEmployees - activeEmployees
  const pendingDocs = mockEmployees.filter(e => !e.email).length

  return (
    <div className="w-full max-w-none overflow-x-hidden min-h-screen p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-yellow-400">HR Portal</h1>
          <p className="text-gray-400 text-sm mt-1">Comprehensive staff management and HR operations</p>
        </div>
        <Button className="bg-yellow-500 hover:bg-yellow-600 text-black">
          <UserPlus className="w-4 h-4 mr-2" />
          Add New Employee
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-200">Total Employees</CardTitle>
            <Users className="h-4 w-4 text-blue-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{totalEmployees}</div>
            <p className="text-xs text-gray-400">Staff & Dealers Combined</p>
          </CardContent>
        </Card>
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-200">Active Staff</CardTitle>
            <UserCheck className="h-4 w-4 text-green-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-400">{activeEmployees}</div>
            <p className="text-xs text-gray-400">Currently Working</p>
          </CardContent>
        </Card>
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-200">Inactive Staff</CardTitle>
            <XCircle className="h-4 w-4 text-red-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-400">{inactiveEmployees}</div>
            <p className="text-xs text-gray-400">Need Attention</p>
          </CardContent>
        </Card>
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-200">Pending Reviews</CardTitle>
            <Clock className="h-4 w-4 text-yellow-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-400">{pendingDocs}</div>
            <p className="text-xs text-gray-400">Documents Missing</p>
          </CardContent>
        </Card>
      </div>

      {/* Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white">Recent Hires</CardTitle>
            <CardDescription className="text-gray-400">Latest additions to the team</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {mockEmployees.slice(0, 5).map((employee) => (
                <div key={employee.id} className="flex items-center justify-between p-3 bg-gray-700 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center"><span className="text-black font-semibold text-sm">{employee.fullName.charAt(0)}</span></div>
                    <div>
                      <p className="text-white font-medium">{employee.fullName}</p>
                      <p className="text-gray-400 text-sm capitalize">{employee.role}</p>
                    </div>
                  </div>
                  <Badge variant={employee.isActive ? "default" : "destructive"}>{employee.isActive ? "Active" : "Inactive"}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white">Pending Actions</CardTitle>
            <CardDescription className="text-gray-400">Items requiring HR attention</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-red-900/20 rounded-lg border border-red-500/20">
                <div className="flex items-center space-x-3">
                  <FileText className="w-5 h-5 text-red-400" />
                  <div>
                    <p className="text-white font-medium">KYC Documents</p>
                    <p className="text-gray-400 text-sm">{pendingDocs} employees missing documents</p>
                  </div>
                </div>
                <Button size="sm" variant="outline" className="border-red-500 text-red-400">
                  Review
                </Button>
              </div>
              <div className="flex items-center justify-between p-3 bg-yellow-900/20 rounded-lg border border-yellow-500/20">
                <div className="flex items-center space-x-3">
                  <Calendar className="w-5 h-5 text-yellow-400" />
                  <div>
                    <p className="text-white font-medium">Contract Renewals</p>
                    <p className="text-gray-400 text-sm">2 contracts expiring this month</p>
                  </div>
                </div>
                <Button size="sm" variant="outline" className="border-yellow-500 text-yellow-400">
                  Review
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}


