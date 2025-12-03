"use client"

import Sidebar from "@/components/Sidebar"
import { RoleProtectedRoute } from "@/components/RoleProtectedRoute"

export default function CashierLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <RoleProtectedRoute allowedRoles={["cashier", "super_admin"]}>
      <div className="flex h-screen bg-gray-900">
        <Sidebar />
        <div className="flex-1 overflow-y-auto">
          {children}
        </div>
      </div>
    </RoleProtectedRoute>
  )
}

