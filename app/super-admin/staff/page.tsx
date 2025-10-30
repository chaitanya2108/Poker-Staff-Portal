"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Users, UserPlus, Edit, X } from "lucide-react"

const mockStaff = [
  { id: '1', full_name: 'Super Admin', email: 'super@pokerroom.com', role: 'super_admin', is_active: true, last_login_at: new Date().toISOString() },
  { id: '2', full_name: 'Admin User', email: 'admin@pokerroom.com', role: 'admin', is_active: true, last_login_at: new Date(Date.now() - 3600000).toISOString() },
  { id: '3', full_name: 'Manager User', email: 'manager@pokerroom.com', role: 'manager', is_active: true, last_login_at: new Date(Date.now() - 7200000).toISOString() },
  { id: '4', full_name: 'Cashier User', email: 'cashier@pokerroom.com', role: 'cashier', is_active: true, last_login_at: new Date(Date.now() - 10800000).toISOString() },
]

export default function StaffPage() {
  return (
    <div className="w-full max-w-none overflow-x-hidden min-h-screen">
      <header className="bg-gray-800 border-b border-gray-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-yellow-400">Staff Management</h1>
            <p className="text-gray-400 text-sm mt-1">Manage staff members and their roles</p>
          </div>
          <Button className="bg-yellow-600 hover:bg-yellow-700 text-gray-900">
            <UserPlus className="w-4 h-4 mr-2" />
            Add Staff Member
          </Button>
        </div>
      </header>

      <main className="p-6">
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="flex items-center text-white">
              <Users className="w-5 h-5 mr-2" />
              Staff Members
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow className="border-gray-700">
                  <TableHead className="text-gray-400">Name</TableHead>
                  <TableHead className="text-gray-400">Email</TableHead>
                  <TableHead className="text-gray-400">Role</TableHead>
                  <TableHead className="text-gray-400">Status</TableHead>
                  <TableHead className="text-gray-400">Last Login</TableHead>
                  <TableHead className="text-gray-400">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockStaff.map((staff) => (
                  <TableRow key={staff.id} className="border-gray-700">
                    <TableCell className="font-medium">{staff.full_name}</TableCell>
                    <TableCell>{staff.email}</TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        staff.role === 'super_admin' 
                          ? 'bg-yellow-600 text-gray-900' 
                          : staff.role === 'admin'
                          ? 'bg-blue-600 text-white'
                          : staff.role === 'manager'
                          ? 'bg-green-600 text-white'
                          : 'bg-purple-600 text-white'
                      }`}>
                        {staff.role.replace('_', ' ')}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        staff.is_active ? 'bg-green-600 text-white' : 'bg-red-600 text-white'
                      }`}>
                        {staff.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </TableCell>
                    <TableCell className="text-gray-400">
                      {staff.last_login_at ? new Date(staff.last_login_at).toLocaleString() : 'Never'}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Button variant="ghost" size="icon" className="text-yellow-400 hover:text-yellow-300">
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="text-red-400 hover:text-red-300">
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}

