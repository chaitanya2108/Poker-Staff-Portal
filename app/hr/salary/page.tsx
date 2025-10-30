"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { IndianRupee } from "lucide-react"

const salaries = [
  { id: "1", employee: "Amit Sharma", month: "September 2025", base: 70000, bonus: 10000, deductions: 2000 },
  { id: "2", employee: "Priya Verma", month: "September 2025", base: 50000, bonus: 6000, deductions: 1500 },
  { id: "3", employee: "Rahul Singh", month: "September 2025", base: 40000, bonus: 3000, deductions: 1000 },
]

export default function HRSalaryPage() {
  return (
    <div className="w-full max-w-none overflow-x-hidden min-h-screen p-6 space-y-6">
      <header className="bg-gray-800 border-b border-gray-700 px-6 py-4 rounded-lg">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-yellow-400">Salary</h1>
            <p className="text-gray-400 text-sm mt-1">Monthly salary overview</p>
          </div>
        </div>
      </header>

      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="flex items-center text-white"><IndianRupee className="w-5 h-5 mr-2" /> Salary Reports</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-gray-700">
                  <TableHead className="text-gray-300">Employee</TableHead>
                  <TableHead className="text-gray-300">Month</TableHead>
                  <TableHead className="text-gray-300">Base</TableHead>
                  <TableHead className="text-gray-300">Bonus</TableHead>
                  <TableHead className="text-gray-300">Deductions</TableHead>
                  <TableHead className="text-gray-300">Net</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {salaries.map((s) => {
                  const net = s.base + s.bonus - s.deductions
                  return (
                    <TableRow key={s.id} className="border-gray-700">
                      <TableCell className="text-white font-medium">{s.employee}</TableCell>
                      <TableCell className="text-gray-300">{s.month}</TableCell>
                      <TableCell className="text-gray-300">₹{s.base.toLocaleString()}</TableCell>
                      <TableCell className="text-gray-300">₹{s.bonus.toLocaleString()}</TableCell>
                      <TableCell className="text-gray-300">₹{s.deductions.toLocaleString()}</TableCell>
                      <TableCell className="text-white font-semibold">₹{net.toLocaleString()}</TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}


