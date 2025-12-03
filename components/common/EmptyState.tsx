"use client"

import { LucideIcon } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"

interface EmptyStateProps {
  icon?: LucideIcon
  title: string
  description?: string
  action?: {
    label: string
    onClick: () => void
  }
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <Card style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A', borderWidth: '2px' }}>
      <CardContent className="p-12 text-center">
        {Icon && (
          <Icon className="w-24 h-24 mx-auto mb-4" style={{ color: '#64748B' }} />
        )}
        <p className="text-lg font-semibold mb-2" style={{ color: '#F8FAFC' }}>{title}</p>
        {description && (
          <p className="text-sm mb-4" style={{ color: '#94A3B8' }}>{description}</p>
        )}
        {action && (
          <button
            onClick={action.onClick}
            className="px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            style={{
              backgroundColor: '#D4AA5A',
              color: '#0B0F12'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#C9A456'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#D4AA5A'}
          >
            {action.label}
          </button>
        )}
      </CardContent>
    </Card>
  )
}

