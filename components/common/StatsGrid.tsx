"use client"

import { ReactNode } from "react"
import { Card, CardContent } from "@/components/ui/card"

interface StatItem {
  label: string
  value: string | number
  icon?: ReactNode
  highlightColor?: string
  description?: string
}

interface StatsGridProps {
  stats: StatItem[]
  columns?: 2 | 3 | 4
  className?: string
}

export function StatsGrid({ stats, columns = 4, className = "" }: StatsGridProps) {
  const gridCols = {
    2: "md:grid-cols-2",
    3: "md:grid-cols-3",
    4: "md:grid-cols-4"
  }

  return (
    <div className={`grid grid-cols-1 ${gridCols[columns]} gap-6 ${className}`}>
      {stats.map((stat, index) => (
        <Card key={index} style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A', borderWidth: '2px' }}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm mb-1" style={{ color: '#94A3B8' }}>{stat.label}</p>
                <p 
                  className="text-3xl font-bold" 
                  style={{ color: stat.highlightColor || '#F8FAFC' }}
                >
                  {stat.value}
                </p>
                {stat.description && (
                  <p className="text-xs mt-1" style={{ color: stat.highlightColor || '#94A3B8' }}>
                    {stat.description}
                  </p>
                )}
              </div>
              {stat.icon && <div>{stat.icon}</div>}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

