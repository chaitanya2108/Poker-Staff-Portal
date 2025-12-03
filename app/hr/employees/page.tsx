"use client"

import { StaffManagementHeader, StaffTable } from "@/components/staff"
import type { StaffMember } from "@/components/staff"

const employees: StaffMember[] = [
  { id: "1", fullName: "Amit Sharma", role: "manager", email: "amit@club.com", phone: "+91 90000 00001", isActive: true },
  { id: "2", fullName: "Priya Verma", role: "dealer", email: "priya@club.com", phone: "+91 90000 00002", isActive: true },
  { id: "3", fullName: "Rahul Singh", role: "cashier", email: "rahul@club.com", phone: "+91 90000 00003", isActive: false },
  { id: "4", fullName: "Neha Gupta", role: "gre", email: "neha@club.com", phone: "+91 90000 00004", isActive: true },
]

export default function HREmployeesPage() {
  const handleView = (employee: StaffMember) => {
    console.log('View employee:', employee)
  }

  const handleToggleActive = (employee: StaffMember) => {
    console.log('Toggle active:', employee)
  }

  return (
    <div className="w-full max-w-none overflow-x-hidden min-h-screen">
      <StaffManagementHeader
        title="Employees"
        description="Manage staff members and dealers"
      />

      <main className="p-6">
        <StaffTable
          staff={employees}
          showPhone={true}
          showLastLogin={false}
          showCreatedAt={false}
          onView={handleView}
          onToggleActive={handleToggleActive}
        />
      </main>
    </div>
  )
}
