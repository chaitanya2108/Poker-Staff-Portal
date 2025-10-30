"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { FileText } from "lucide-react"

const contracts = [
  { id: "1", employee: "Amit Sharma", type: "Permanent", start: "2025-01-01", end: "Ongoing", salary: 80000, status: "Active" },
  { id: "2", employee: "Priya Verma", type: "Contract", start: "2025-06-01", end: "2026-05-31", salary: 60000, status: "Pending Signature" },
  { id: "3", employee: "Rahul Singh", type: "Probation", start: "2025-03-01", end: "2025-09-01", salary: 45000, status: "Expired" },
]

export default function HRContractsPage() {
  return (
    <div className="w-full max-w-none overflow-x-hidden min-h-screen p-6 space-y-6">
      <header className="bg-gray-800 border-b border-gray-700 px-6 py-4 rounded-lg">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-yellow-400">Contracts</h1>
            <p className="text-gray-400 text-sm mt-1">Manage employee contracts and agreements</p>
          </div>
        </div>
      </header>

      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="flex items-center text-white"><FileText className="w-5 h-5 mr-2" /> Employment Contracts</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-gray-700">
                  <TableHead className="text-gray-300">Employee</TableHead>
                  <TableHead className="text-gray-300">Type</TableHead>
                  <TableHead className="text-gray-300">Start</TableHead>
                  <TableHead className="text-gray-300">End</TableHead>
                  <TableHead className="text-gray-300">Salary</TableHead>
                  <TableHead className="text-gray-300">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {contracts.map((c, idx) => (
                  <TableRow key={c.id} className="border-gray-700">
                    <TableCell className="text-white font-medium">{c.employee}</TableCell>
                    <TableCell className="text-gray-300">{c.type}</TableCell>
                    <TableCell className="text-gray-300">{c.start}</TableCell>
                    <TableCell className="text-gray-300">{c.end}</TableCell>
                    <TableCell className="text-gray-300">₹{c.salary.toLocaleString()}</TableCell>
                    <TableCell>
                      <Badge variant={idx % 4 === 0 ? 'default' : idx % 4 === 1 ? 'secondary' : idx % 4 === 2 ? 'destructive' : 'outline'}>{c.status}</Badge>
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


