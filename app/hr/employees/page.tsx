"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Users, Eye, CheckCircle, XCircle } from "lucide-react"

const employees = [
  { id: "1", fullName: "Amit Sharma", role: "manager", email: "amit@club.com", phone: "+91 90000 00001", isActive: true },
  { id: "2", fullName: "Priya Verma", role: "dealer", email: "priya@club.com", phone: "+91 90000 00002", isActive: true },
  { id: "3", fullName: "Rahul Singh", role: "cashier", email: "rahul@club.com", phone: "+91 90000 00003", isActive: false },
  { id: "4", fullName: "Neha Gupta", role: "gre", email: "neha@club.com", phone: "+91 90000 00004", isActive: true },
]

export default function HREmployeesPage() {
  return (
    <div className="w-full max-w-none overflow-x-hidden min-h-screen p-6 space-y-6">
      <header className="bg-gray-800 border-b border-gray-700 px-6 py-4 rounded-lg">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-yellow-400">Employees</h1>
            <p className="text-gray-400 text-sm mt-1">Manage staff members and dealers</p>
          </div>
        </div>
      </header>

      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="flex items-center text-white"><Users className="w-5 h-5 mr-2" /> All Employees</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-gray-700">
                  <TableHead className="text-gray-300">Name</TableHead>
                  <TableHead className="text-gray-300">Role</TableHead>
                  <TableHead className="text-gray-300">Email</TableHead>
                  <TableHead className="text-gray-300">Phone</TableHead>
                  <TableHead className="text-gray-300">Status</TableHead>
                  <TableHead className="text-gray-300">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {employees.map((e) => (
                  <TableRow key={e.id} className="border-gray-700">
                    <TableCell className="text-white font-medium">{e.fullName}</TableCell>
                    <TableCell className="capitalize text-gray-300">{e.role}</TableCell>
                    <TableCell className="text-gray-300">{e.email || 'Not provided'}</TableCell>
                    <TableCell className="text-gray-300">{e.phone || 'Not provided'}</TableCell>
                    <TableCell>
                      <Badge variant={e.isActive ? 'default' : 'destructive'}>{e.isActive ? 'Active' : 'Inactive'}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline"><Eye className="w-4 h-4" /></Button>
                        <Button size="sm" variant={e.isActive ? 'destructive' : 'default'}>
                          {e.isActive ? <XCircle className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}


