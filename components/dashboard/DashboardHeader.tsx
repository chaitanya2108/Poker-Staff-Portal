"use client"

import { Bell, Settings } from "lucide-react"

interface DashboardHeaderProps {
  title: string
  description: string
  notificationCount?: number
  onNotificationClick?: () => void
  onSettingsClick?: () => void
}

export function DashboardHeader({
  title,
  description,
  notificationCount = 0,
  onNotificationClick,
  onSettingsClick
}: DashboardHeaderProps) {
  return (
    <header className="px-6 py-4" style={{ backgroundColor: '#13161B', borderBottomColor: '#2A2A2A', borderBottomWidth: '2px' }}>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: '#D4AA5A' }}>{title}</h1>
          <p className="text-sm mt-1" style={{ color: '#94A3B8' }}>{description}</p>
        </div>
        <div className="flex items-center space-x-4">
          {notificationCount > 0 && (
            <button 
              className="relative p-2 transition-colors" 
              style={{ color: '#94A3B8' }} 
              onMouseEnter={(e) => e.currentTarget.style.color = '#D4AA5A'} 
              onMouseLeave={(e) => e.currentTarget.style.color = '#94A3B8'}
              onClick={onNotificationClick}
            >
              <Bell className="w-5 h-5" />
              <span 
                className="absolute -top-1 -right-1 text-xs w-5 h-5 rounded-full flex items-center justify-center" 
                style={{ backgroundColor: '#8A1A1A', color: '#F8FAFC' }}
              >
                {notificationCount}
              </span>
            </button>
          )}
          <button 
            className="flex items-center space-x-2 transition-colors" 
            style={{ color: '#94A3B8' }} 
            onMouseEnter={(e) => e.currentTarget.style.color = '#D4AA5A'} 
            onMouseLeave={(e) => e.currentTarget.style.color = '#94A3B8'}
            onClick={onSettingsClick}
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  )
}

