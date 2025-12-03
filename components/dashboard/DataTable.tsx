"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { LucideIcon } from "lucide-react"
import { ReactNode } from "react"

export interface TableColumn {
  key: string
  label: string
  render?: (value: any, row: any) => ReactNode
}

interface DataTableProps {
  title: string
  icon?: LucideIcon
  columns: TableColumn[]
  data: any[]
  actionButton?: {
    label: string
    icon: LucideIcon
    onClick: () => void
  }
  rowActions?: (row: any) => ReactNode
}

export function DataTable({
  title,
  icon: Icon,
  columns,
  data,
  actionButton,
  rowActions
}: DataTableProps) {
  return (
    <Card style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A', borderWidth: '2px' }}>
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold flex items-center" style={{ color: '#F8FAFC' }}>
            {Icon && <Icon className="w-5 h-5 mr-2" style={{ color: '#D4AA5A' }} />}
            {title}
          </h3>
          {actionButton && (
            <Button 
              className="transition-all duration-300" 
              style={{ 
                background: 'linear-gradient(135deg, #0F4D35 0%, #136E4B 100%)', 
                color: '#D4AA5A' 
              }} 
              onMouseEnter={(e) => { 
                e.currentTarget.style.background = 'linear-gradient(135deg, #136E4B 0%, #10B981 100%)' 
              }} 
              onMouseLeave={(e) => { 
                e.currentTarget.style.background = 'linear-gradient(135deg, #0F4D35 0%, #136E4B 100%)' 
              }}
              onClick={actionButton.onClick}
            >
              <actionButton.icon className="w-4 h-4 mr-2" />
              {actionButton.label}
            </Button>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ borderBottomColor: '#2A2A2A', borderBottomWidth: '1px' }}>
                {columns.map((column) => (
                  <th 
                    key={column.key} 
                    className="text-left py-3 px-4 text-sm font-medium" 
                    style={{ color: '#94A3B8' }}
                  >
                    {column.label}
                  </th>
                ))}
                {rowActions && (
                  <th className="text-left py-3 px-4 text-sm font-medium" style={{ color: '#94A3B8' }}>
                    Actions
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {data.map((row, index) => (
                <tr 
                  key={row.id || index} 
                  style={{ backgroundColor: index % 2 === 0 ? '#0B0F12' : '#13161B' }}
                >
                  {columns.map((column) => (
                    <td key={column.key} className="py-3 px-4 text-sm" style={{ color: column.key === 'name' || column.key === 'full_name' ? '#F8FAFC' : '#94A3B8' }}>
                      {column.render 
                        ? column.render(row[column.key], row)
                        : row[column.key]
                      }
                    </td>
                  ))}
                  {rowActions && (
                    <td className="py-3 px-4 text-sm">
                      {rowActions(row)}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Card>
  )
}

