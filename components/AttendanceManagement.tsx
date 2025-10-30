"use client"

// Minimal shim of AttendanceManagement using the same API shape as the reference.
// Uses basic UI and mock-friendly behavior to avoid build errors.

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Calendar, Users, CheckCircle, XCircle, Timer } from "lucide-react"
import { useEffect, useState } from "react"

type RecordItem = {
  id: string
  employeeName: string
  employeeRole: string
  status: "present" | "absent" | "late" | "half_day" | "holiday"
  clockInTime?: string | null
  clockOutTime?: string | null
  totalHours?: number | null
}

export default function AttendanceManagement() {
  const [date, setDate] = useState<string>(new Date().toISOString().split("T")[0])
  const [records, setRecords] = useState<RecordItem[]>([])

  useEffect(() => {
    // Mock data; replace with API calls later
    setRecords([
      { id: "1", employeeName: "Amit Sharma", employeeRole: "manager", status: "present", clockInTime: "10:02", clockOutTime: null, totalHours: null },
      { id: "2", employeeName: "Priya Verma", employeeRole: "dealer", status: "late", clockInTime: "11:10", clockOutTime: null, totalHours: null },
      { id: "3", employeeName: "Rahul Singh", employeeRole: "cashier", status: "absent" },
    ])
  }, [date])

  const present = records.filter(r => r.status === "present").length
  const absent = records.filter(r => r.status === "absent").length
  const late = records.filter(r => r.status === "late").length

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Attendance Management</h1>
          <p className="text-gray-400">Manual punch in/out system and reporting</p>
        </div>
        <input
          type="date"
          className="bg-gray-700 border-gray-600 text-white rounded px-3 py-2"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-gray-800 border-gray-700"><CardContent className="p-4"><div className="flex items-center gap-2"><Users className="w-5 h-5 text-blue-400" /><div><p className="text-sm text-gray-400">Total Staff</p><p className="text-xl font-bold text-white">{records.length}</p></div></div></CardContent></Card>
        <Card className="bg-gray-800 border-gray-700"><CardContent className="p-4"><div className="flex items-center gap-2"><CheckCircle className="w-5 h-5 text-green-400" /><div><p className="text-sm text-gray-400">Present Today</p><p className="text-xl font-bold text-white">{present}</p></div></div></CardContent></Card>
        <Card className="bg-gray-800 border-gray-700"><CardContent className="p-4"><div className="flex items-center gap-2"><XCircle className="w-5 h-5 text-red-400" /><div><p className="text-sm text-gray-400">Absent Today</p><p className="text-xl font-bold text-white">{absent}</p></div></div></CardContent></Card>
        <Card className="bg-gray-800 border-gray-700"><CardContent className="p-4"><div className="flex items-center gap-2"><Timer className="w-5 h-5 text-yellow-400" /><div><p className="text-sm text-gray-400">Late Today</p><p className="text-xl font-bold text-white">{late}</p></div></div></CardContent></Card>
      </div>

      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-gray-200 flex items-center gap-2"><Calendar className="w-5 h-5" /> Daily Attendance - {new Date(date).toLocaleDateString()}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {records.length === 0 ? (
            <div className="text-center py-8 text-gray-400">No records</div>
          ) : (
            records.map((r) => (
              <div key={r.id} className="bg-gray-700 rounded-lg p-4 flex items-center justify-between">
                <div>
                  <p className="text-white font-medium">{r.employeeName}</p>
                  <p className="text-gray-400 text-sm capitalize">{r.employeeRole}</p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-sm text-gray-300">
                    <div>In: {r.clockInTime || "—"}</div>
                    <div>Out: {r.clockOutTime || "—"}</div>
                  </div>
                  <Badge className={
                    r.status === "present" ? "bg-green-600" :
                    r.status === "absent" ? "bg-red-600" :
                    r.status === "late" ? "bg-yellow-600" :
                    r.status === "half_day" ? "bg-orange-600" : "bg-blue-600"
                  }>
                    {r.status.replace("_"," ").toUpperCase()}
                  </Badge>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  )
}


