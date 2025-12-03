"use client"

import { LucideIcon } from "lucide-react"
import { Button } from "@/components/ui/button"

interface StaffManagementHeaderProps {
  title: string
  description: string
  actionButton?: {
    label: string
    icon: LucideIcon
    onClick: () => void
  }
}

export function StaffManagementHeader({
  title,
  description,
  actionButton
}: StaffManagementHeaderProps) {
  const ActionIcon = actionButton?.icon

  return (
    <header 
      className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 flex-shrink-0" 
      style={{ 
        backgroundColor: '#13161B', 
        borderBottomColor: '#2A2A2A', 
        borderBottomWidth: '2px' 
      }}
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 w-full">
        <div className="min-w-0 flex-1">
          <h1 className="text-xl sm:text-2xl font-bold truncate" style={{ color: '#D4AA5A' }}>
            {title}
          </h1>
          <p className="text-xs sm:text-sm mt-1 text-ellipsis overflow-hidden" style={{ color: '#94A3B8' }}>
            {description}
          </p>
        </div>
        {actionButton && (
          <Button
            size="sm"
            className="transition-all duration-300 w-full sm:w-auto touch-manipulation"
            style={{
              background: 'linear-gradient(135deg, #D4AA5A 0%, #C9A456 100%)',
              color: '#0B0F12'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'linear-gradient(135deg, #C9A456 0%, #D4AA5A 100%)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'linear-gradient(135deg, #D4AA5A 0%, #C9A456 100%)'
            }}
            onClick={actionButton.onClick}
          >
            {ActionIcon && <ActionIcon className="w-4 h-4 sm:mr-2" />}
            <span className="hidden sm:inline">{actionButton.label}</span>
            <span className="sm:hidden">Add</span>
          </Button>
        )}
      </div>
    </header>
  )
}

