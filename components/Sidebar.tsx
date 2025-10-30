"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { 
  BarChart3, 
  Users, 
  Table, 
  FileText, 
  DollarSign, 
  Crown, 
  Banknote,
  LogOut,
  Menu,
  X,
  MessageCircle,
  Bell,
  Gift,
  Clock,
  Receipt,
  Wallet,
  Package,
} from "lucide-react"

const sidebarMenus = {
  super_admin: [
    { path: '/super-admin/dashboard', icon: BarChart3, label: 'Dashboard' },
    { path: '/super-admin/staff', icon: Users, label: 'Staff' },
    { path: '/super-admin/players', icon: Users, label: 'Players' },
    { path: '/super-admin/registered-players', icon: Crown, label: 'Registered Players' },
    { path: '/super-admin/tables', icon: Table, label: 'Tables Management' },
    { path: '/super-admin/dealers', icon: Users, label: 'Dealers' },
    { path: '/super-admin/kyc', icon: FileText, label: 'KYC Review' },
    { path: '/super-admin/credit', icon: DollarSign, label: 'Credit' },
    { path: '/super-admin/chat', icon: MessageCircle, label: 'Real-Time Chat' },
    { path: '/super-admin/fnb-portal', icon: Banknote, label: 'F and B Portal' },
    { path: '/super-admin/reports', icon: BarChart3, label: 'Reports' },
    { path: '/super-admin/waitlist', icon: Users, label: 'Waitlist' },
  ],
  admin: [
    { path: '/admin/dashboard', icon: BarChart3, label: 'Dashboard' },
    { path: '/admin/staff', icon: Users, label: 'Staff' },
    { path: '/admin/players', icon: Users, label: 'Players' },
    { path: '/admin/registered-players', icon: Crown, label: 'Registered Players' },
    { path: '/admin/tables', icon: Table, label: 'Tables Management' },
    { path: '/admin/dealers', icon: Users, label: 'Dealers' },
    { path: '/admin/kyc', icon: FileText, label: 'KYC Review', badgeCount: true },
    { path: '/admin/chat', icon: MessageCircle, label: 'Real-Time Chat' },
    { path: '/admin/push-notifications', icon: Bell, label: 'Push Notifications' },
    { path: '/admin/offers', icon: Gift, label: 'Offers Management' },
    { path: '/admin/fnb-portal', icon: Banknote, label: 'F and B Portal' },
    { path: '/admin/reports', icon: BarChart3, label: 'Reports' },
    { path: '/admin/waitlist', icon: Users, label: 'Waitlist' },
  ],
  manager: [
    { path: '/manager/dashboard', icon: BarChart3, label: 'Dashboard' },
    { path: '/manager/players', icon: Users, label: 'Players' },
    { path: '/manager/registered-players', icon: Crown, label: 'Registered Players' },
    { path: '/manager/tables-management', icon: Table, label: 'Tables Management' },
    { path: '/manager/table-ledger', icon: Table, label: 'Table Ledger' },
    { path: '/manager/account-ledger', icon: Clock, label: 'Account Ledger' },
    { path: '/manager/dealers', icon: Users, label: 'Dealers' },
    { path: '/manager/push-notifications', icon: Bell, label: 'Push Notifications' },
    { path: '/manager/offers', icon: Gift, label: 'Offers Management' },
    { path: '/manager/waitlist', icon: Users, label: 'Waitlist' },
  ],
  cashier: [
    { path: '/cashier/dashboard', icon: BarChart3, label: 'Dashboard' },
    { path: '/cashier/players', icon: Users, label: 'Players' },
    { path: '/cashier/registered-players', icon: Crown, label: 'Registered Players' },
    { path: '/cashier/dual-account', icon: DollarSign, label: 'Dual Account Management' },
    { path: '/cashier/table-ledger', icon: Table, label: 'Table Ledger' },
    { path: '/cashier/accounts', icon: DollarSign, label: 'Accounts' },
    { path: '/cashier/expenses', icon: Receipt, label: 'Expenses' },
    { path: '/cashier/reports', icon: BarChart3, label: 'Reports' },
    { path: '/cashier/waitlist', icon: Users, label: 'Waitlist' },
  ],
  gre: [
    { path: '/gre/dashboard', icon: BarChart3, label: 'Dashboard' },
    { path: '/gre/players', icon: Users, label: 'Players' },
    { path: '/gre/tables', icon: Table, label: 'Tables (View-Only)' },
    { path: '/gre/kyc', icon: FileText, label: 'KYC Review' },
    { path: '/gre/push-notifications', icon: Bell, label: 'Push Notifications' },
    { path: '/gre/chat', icon: MessageCircle, label: 'Real-Time Chat' },
  ],
  hr: [
    { path: '/hr/dashboard', icon: BarChart3, label: 'Dashboard' },
    { path: '/hr/employees', icon: Users, label: 'Employees' },
    { path: '/hr/attendance', icon: Clock, label: 'Attendance' },
    { path: '/hr/documents', icon: FileText, label: 'Documents' },
    { path: '/hr/contracts', icon: FileText, label: 'Contracts' },
    { path: '/hr/kyc', icon: FileText, label: 'KYC Review' },
  ],
  fnb: [
    { path: '/fnb/dashboard', icon: BarChart3, label: 'Dashboard' },
    { path: '/fnb/inventory', icon: Package, label: 'Inventory' },
    { path: '/fnb/reports', icon: BarChart3, label: 'Reports' },
    { path: '/fnb/chat', icon: MessageCircle, label: 'Real-Time Chat' },
  ],
}

export default function Sidebar() {
  const pathname = usePathname()
  const [isMobileOpen, setIsMobileOpen] = useState(false)
  const [kycCount, setKycCount] = useState(0)

  // Mock KYC count for UI
  useEffect(() => {
    setKycCount(5) // Mock data
  }, [])

  // Determine role from pathname
  const isSuperAdmin = pathname.startsWith('/super-admin')
  const isAdmin = pathname.startsWith('/admin')
  const isManager = pathname.startsWith('/manager')
  const isCashier = pathname.startsWith('/cashier')
  const isGRE = pathname.startsWith('/gre')
  const isHR = pathname.startsWith('/hr')
  const isFnb = pathname.startsWith('/fnb')
  const currentRole = isSuperAdmin ? 'super_admin' : isAdmin ? 'admin' : isManager ? 'manager' : isCashier ? 'cashier' : isGRE ? 'gre' : isHR ? 'hr' : isFnb ? 'fnb' : 'super_admin'
  const menuItems = sidebarMenus[currentRole as keyof typeof sidebarMenus] || []

  return (
    <div className="h-full flex">
      {/* Mobile hamburger button */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button
          onClick={() => setIsMobileOpen(!isMobileOpen)}
          className="p-2 bg-gray-800 text-white rounded-lg shadow-lg"
        >
          {isMobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile overlay */}
      {isMobileOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={cn(
        "bg-gray-800 border-r border-gray-700 h-screen overflow-y-auto transition-transform duration-300 ease-in-out z-50",
        "fixed lg:relative lg:translate-x-0",
        isMobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
        "w-80 lg:w-64"
      )}>
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-700">
          <h1 className={`text-xl font-bold ${isSuperAdmin ? 'text-yellow-400' : isAdmin ? 'text-blue-400' : isManager ? 'text-green-400' : isCashier ? 'text-purple-400' : isGRE ? 'text-indigo-400' : isHR ? 'text-yellow-400' : isFnb ? 'text-orange-400' : 'text-yellow-400'}`}>
            Poker Staff
          </h1>
          <button
            onClick={() => setIsMobileOpen(false)}
            className="lg:hidden p-2 rounded-lg hover:bg-gray-700 transition-colors"
          >
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        {/* User Info */}
        <div className="p-4 border-b border-gray-700">
          <div className="flex items-center space-x-3">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
              isSuperAdmin ? 'bg-yellow-600' : isAdmin ? 'bg-blue-600' : isManager ? 'bg-green-600' : isCashier ? 'bg-purple-600' : isGRE ? 'bg-indigo-600' : isHR ? 'bg-yellow-600' : isFnb ? 'bg-orange-600' : 'bg-gray-600'
            }`}>
              <Users className="w-5 h-5 text-gray-900" />
            </div>
            <div>
              <p className="text-sm font-medium text-white">{isSuperAdmin ? 'Super Admin' : isAdmin ? 'Admin' : isManager ? 'Manager' : isCashier ? 'Cashier' : isGRE ? 'GRE' : isHR ? 'HR' : isFnb ? 'F&B Manager' : 'User'}</p>
              <p className="text-xs text-gray-400">{isSuperAdmin ? 'super@pokerroom.com' : isAdmin ? 'admin@pokerroom.com' : isManager ? 'manager@pokerroom.com' : isCashier ? 'cashier@pokerroom.com' : isGRE ? 'gre@pokerroom.com' : isHR ? 'hr@pokerroom.com' : isFnb ? 'fnb@pokerroom.com' : 'user@pokerroom.com'}</p>
              <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium mt-1 ${
                isSuperAdmin ? 'bg-yellow-100 text-yellow-800' : isAdmin ? 'bg-blue-100 text-blue-800' : isManager ? 'bg-green-100 text-green-800' : isCashier ? 'bg-purple-100 text-purple-800' : isGRE ? 'bg-indigo-100 text-indigo-800' : isHR ? 'bg-yellow-100 text-yellow-800' : isFnb ? 'bg-orange-100 text-orange-800' : 'bg-gray-100 text-gray-800'
              }`}>
                {isSuperAdmin ? 'Super Admin' : isAdmin ? 'Admin' : isManager ? 'Manager' : isCashier ? 'Cashier' : isGRE ? 'GRE' : isHR ? 'HR' : isFnb ? 'F&B Manager' : 'User'}
              </span>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-2 py-4 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.path
            
            return (
              <Link
                key={item.path}
                href={item.path}
                className={cn(
                  "flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors duration-200",
                  isActive 
                    ? (isSuperAdmin 
                      ? "bg-yellow-400 text-black" 
                      : isAdmin
                      ? "bg-blue-400 text-white"
                      : isManager
                      ? "bg-green-400 text-white"
                      : isCashier
                      ? "bg-purple-400 text-white"
                      : "bg-yellow-400 text-black")
                    : "text-gray-300 hover:bg-gray-700 hover:text-white"
                )}
                onClick={() => setIsMobileOpen(false)}
              >
                <Icon className={cn(
                  "flex-shrink-0 w-5 h-5 mr-3",
                  isActive && (isSuperAdmin ? "text-black" : isAdmin ? "text-white" : isManager ? "text-white" : isCashier ? "text-white" : isGRE ? "text-white" : isHR ? "text-black" : "text-black")
                )} />
                <span className="flex-1">{item.label}</span>
                {item.label === 'KYC Review' && kycCount > 0 && (
                  <span className="ml-auto bg-red-600 text-white text-xs px-2 py-1 rounded-full">
                    {kycCount}
                  </span>
                )}
              </Link>
            )
          })}
        </nav>

        {/* Sign Out */}
        <div className="p-4 border-t border-gray-700">
          <Link
            href="/"
            className="w-full flex items-center px-3 py-2 text-sm font-medium text-gray-300 hover:bg-gray-700 hover:text-white rounded-lg transition-colors duration-200"
          >
            <LogOut className="w-5 h-5 mr-3" />
            Sign Out
          </Link>
        </div>
      </div>
    </div>
  )
}

