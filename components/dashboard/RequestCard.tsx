"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { LucideIcon } from "lucide-react"
import { ReactNode } from "react"

interface RequestItem {
  id: string | number
  title: string
  subtitle?: string
  metadata?: string
  status?: string
  statusColor?: "green" | "gold" | "red"
  amount?: string | number
  actions?: Array<{
    label: string
    icon?: LucideIcon
    onClick: () => void
    variant?: "green" | "red"
  }>
  customContent?: ReactNode
}

interface RequestCardProps {
  title: string
  icon?: LucideIcon
  items: RequestItem[]
  badgeCount?: number
  emptyMessage?: string
  emptyIcon?: LucideIcon
}

export function RequestCard({
  title,
  icon: Icon,
  items,
  badgeCount,
  emptyMessage = "No items",
  emptyIcon: EmptyIcon
}: RequestCardProps) {
  const getStatusColor = (status?: string, statusColor?: "green" | "gold" | "red") => {
    if (statusColor) {
      const colors = {
        green: '#10B981',
        gold: '#D4AA5A',
        red: '#DC2626'
      }
      return colors[statusColor]
    }
    return '#DC2626'
  }

  return (
    <Card style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A', borderWidth: '2px' }}>
      <div className="p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center" style={{ color: '#F8FAFC' }}>
          {Icon && <Icon className="w-5 h-5 mr-2" style={{ color: '#D4AA5A' }} />}
          {title}
          {badgeCount !== undefined && badgeCount > 0 && (
            <span 
              className="ml-auto text-xs px-2 py-1 rounded-full" 
              style={{ backgroundColor: '#8A1A1A', color: '#F8FAFC' }}
            >
              {badgeCount}
            </span>
          )}
        </h3>
        {items.length > 0 ? (
          <div className="space-y-3">
            {items.map((item) => (
              <div 
                key={item.id} 
                className="p-4 rounded-lg" 
                style={{ backgroundColor: '#0B0F12' }}
              >
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium" style={{ color: '#F8FAFC' }}>{item.title}</h4>
                  {item.status && (
                    <span 
                      className="text-sm" 
                      style={{ color: getStatusColor(item.status, item.statusColor) }}
                    >
                      {item.status}
                    </span>
                  )}
                  {item.amount && (
                    <span className="font-semibold" style={{ color: '#D4AA5A' }}>
                      {typeof item.amount === 'number' ? `₹${item.amount.toLocaleString()}` : item.amount}
                    </span>
                  )}
                </div>
                {item.subtitle && (
                  <div className="text-sm mb-3" style={{ color: '#94A3B8' }}>
                    {item.subtitle}
                  </div>
                )}
                {item.metadata && (
                  <div className="text-sm mb-3" style={{ color: '#94A3B8' }}>
                    {item.metadata}
                  </div>
                )}
                {item.customContent}
                {item.actions && item.actions.length > 0 && (
                  <div className="flex space-x-2 mt-3">
                    {item.actions.map((action, index) => {
                      const ActionIcon = action.icon
                      const isGreen = action.variant === "green" || action.variant === undefined
                      const isRed = action.variant === "red"
                      
                      return (
                        <Button
                          key={index}
                          size="sm"
                          className="transition-all duration-300"
                          style={{
                            background: isGreen 
                              ? 'linear-gradient(135deg, #0F4D35 0%, #136E4B 100%)'
                              : 'linear-gradient(135deg, #8A1A1A 0%, #B21C1C 100%)',
                            color: '#D4AA5A'
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = isGreen
                              ? 'linear-gradient(135deg, #136E4B 0%, #10B981 100%)'
                              : 'linear-gradient(135deg, #B21C1C 0%, #DC2626 100%)'
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = isGreen
                              ? 'linear-gradient(135deg, #0F4D35 0%, #136E4B 100%)'
                              : 'linear-gradient(135deg, #8A1A1A 0%, #B21C1C 100%)'
                          }}
                          onClick={action.onClick}
                        >
                          {ActionIcon && <ActionIcon className="w-3 h-3 mr-1" />}
                          {action.label}
                        </Button>
                      )
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            {EmptyIcon && <EmptyIcon className="w-12 h-12 mx-auto mb-4" style={{ color: '#64748B' }} />}
            <p style={{ color: '#94A3B8' }}>{emptyMessage}</p>
          </div>
        )}
      </div>
    </Card>
  )
}

