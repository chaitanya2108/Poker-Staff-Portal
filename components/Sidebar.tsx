"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { useAuth } from "@/contexts/AuthContext"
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
  Trophy,
} from "lucide-react"

const sidebarMenus = {
  super_admin: [
    { path: '/super-admin/dashboard', icon: BarChart3, label: 'Dashboard' },
    { path: '/super-admin/staff', icon: Users, label: 'Staff' },
    { path: '/super-admin/players', icon: Users, label: 'Players' },
    { path: '/super-admin/registered-players', icon: Crown, label: 'Registered Players' },
    { path: '/super-admin/tables', icon: Table, label: 'Tables Management' },
    { path: '/super-admin/dealers', icon: Users, label: 'Dealers' },
    { path: '/super-admin/tournaments', icon: Trophy, label: 'Tournaments' },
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
    { path: '/admin/tournaments', icon: Trophy, label: 'Tournaments' },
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
  const { user, logout } = useAuth()
  const [isMobileOpen, setIsMobileOpen] = useState(false)
  const [kycCount, setKycCount] = useState(0)

  // Mock KYC count for UI
  useEffect(() => {
    setKycCount(5) // Mock data
  }, [])

  const handleLogout = async (e: React.MouseEvent) => {
    e.preventDefault()
    await logout()
  }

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
          className="p-2 shadow-lg transition-all duration-300 hover:scale-110"
          style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A', borderWidth: '1px', color: '#F8FAFC' }}
          onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#2A2A2A'; e.currentTarget.style.borderColor = '#D4AA5A'; }}
          onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#13161B'; e.currentTarget.style.borderColor = '#2A2A2A'; }}
        >
          {isMobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile overlay */}
      {isMobileOpen && (
        <div 
          className="lg:hidden fixed inset-0 z-40"
          style={{ backgroundColor: 'rgba(11, 15, 18, 0.8)' }}
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={cn(
        "h-screen overflow-y-auto transition-transform duration-300 ease-in-out z-50 shadow-2xl",
        "fixed lg:relative lg:translate-x-0",
        isMobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
        "w-80 lg:w-64"
      )}
      style={{ backgroundColor: '#13161B', borderRightColor: '#2A2A2A', borderRightWidth: '2px' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4" style={{ borderBottomColor: '#2A2A2A', borderBottomWidth: '2px' }}>
          <h1 className="text-xl font-bold" style={{ color: '#D4AA5A' }}>
            Poker Staff
          </h1>
          <button
            onClick={() => setIsMobileOpen(false)}
            className="lg:hidden p-2 transition-all duration-200 rounded-lg"
            style={{ color: '#94A3B8' }}
            onMouseEnter={(e) => e.currentTarget.style.color = '#D4AA5A'}
            onMouseLeave={(e) => e.currentTarget.style.color = '#94A3B8'}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User Info */}
        <div className="p-4" style={{ borderBottomColor: '#2A2A2A', borderBottomWidth: '1px' }}>
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 flex items-center justify-center shadow-md rounded-full transition-transform duration-300 hover:scale-110" style={{ background: 'linear-gradient(135deg, #0F4D35 0%, #136E4B 100%)' }}>
              <Users className="w-5 h-5" style={{ color: '#D4AA5A' }} />
            </div>
            <div>
              <p className="text-sm font-medium" style={{ color: '#F8FAFC' }}>{user?.fullName || (isSuperAdmin ? 'Super Admin' : isAdmin ? 'Admin' : isManager ? 'Manager' : isCashier ? 'Cashier' : isGRE ? 'GRE' : isHR ? 'HR' : isFnb ? 'F&B Manager' : 'User')}</p>
              <p className="text-xs" style={{ color: '#94A3B8' }}>{user?.email || (isSuperAdmin ? 'super@pokerroom.com' : isAdmin ? 'admin@pokerroom.com' : isManager ? 'manager@pokerroom.com' : isCashier ? 'cashier@pokerroom.com' : isGRE ? 'gre@pokerroom.com' : isHR ? 'hr@pokerroom.com' : isFnb ? 'fnb@pokerroom.com' : 'user@pokerroom.com')}</p>
              <span className="inline-flex items-center px-2 py-1 text-xs font-medium mt-1 rounded-full transition-all duration-200 hover:scale-105" style={{ backgroundColor: '#0F4D35', color: '#D4AA5A' }}>
                {user?.role ? user.role.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ') : (isSuperAdmin ? 'Super Admin' : isAdmin ? 'Admin' : isManager ? 'Manager' : isCashier ? 'Cashier' : isGRE ? 'GRE' : isHR ? 'HR' : isFnb ? 'F&B Manager' : 'User')}
              </span>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-2 py-4 space-y-1">
          {menuItems.map((item, index) => {
            const Icon = item.icon
            const isActive = pathname === item.path
            
            return (
              <Link
                key={item.path}
                href={item.path}
                className={cn(
                  "flex items-center px-3 py-2 text-sm font-medium transition-all duration-300 rounded-lg",
                  isActive ? "shadow-md" : ""
                )}
                style={{
                  ...(isActive 
                    ? { background: 'linear-gradient(135deg, #0F4D35 0%, #136E4B 100%)', color: '#D4AA5A' }
                    : { color: '#94A3B8' })
                }}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.backgroundColor = '#0B0F12'
                    e.currentTarget.style.color = '#D4AA5A'
                    e.currentTarget.style.transform = 'translateX(4px)'
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.backgroundColor = 'transparent'
                    e.currentTarget.style.color = '#94A3B8'
                    e.currentTarget.style.transform = 'translateX(0)'
                  }
                }}
                onClick={() => setIsMobileOpen(false)}
              >
                <Icon className="flex-shrink-0 w-5 h-5 mr-3" />
                <span className="flex-1">{item.label}</span>
                {item.label === 'KYC Review' && kycCount > 0 && (
                  <span className="ml-auto text-xs px-2 py-1 rounded-full" style={{ backgroundColor: '#8A1A1A', color: '#F8FAFC' }}>
                    {kycCount}
                  </span>
                )}
              </Link>
            )
          })}
        </nav>

        {/* Sign Out */}
        <div className="p-4" style={{ borderTopColor: '#2A2A2A', borderTopWidth: '1px' }}>
          <button
            onClick={handleLogout}
            className="w-full flex items-center px-3 py-2 text-sm font-medium transition-all duration-300 rounded-lg"
            style={{ color: '#94A3B8' }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#0B0F12'
              e.currentTarget.style.color = '#D4AA5A'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent'
              e.currentTarget.style.color = '#94A3B8'
            }}
          >
            <LogOut className="w-5 h-5 mr-3" />
            Sign Out
          </button>
        </div>
      </div>
    </div>
  )
}

