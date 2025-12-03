"use client"

import { Calendar } from "lucide-react"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

interface DateRangePickerProps {
  from: string
  to: string
  onFromChange: (date: string) => void
  onToChange: (date: string) => void
  onRefresh?: () => void
  isLoading?: boolean
  showSingleDate?: boolean
  singleDate?: string
  onSingleDateChange?: (date: string) => void
  singleDateLabel?: string
  className?: string
}

export function DateRangePicker({
  from,
  to,
  onFromChange,
  onToChange,
  onRefresh,
  isLoading = false,
  showSingleDate = false,
  singleDate,
  onSingleDateChange,
  singleDateLabel = "Daily Report Date:",
  className = ""
}: DateRangePickerProps) {
  return (
    <Card style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A', borderWidth: '2px' }} className={className}>
      <CardContent className="p-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center space-x-2">
            <Label htmlFor="date-from" style={{ color: '#F8FAFC' }}>From:</Label>
            <Input
              id="date-from"
              type="date"
              value={from}
              onChange={(e) => onFromChange(e.target.value)}
              style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}
            />
          </div>
          <div className="flex items-center space-x-2">
            <Label htmlFor="date-to" style={{ color: '#F8FAFC' }}>To:</Label>
            <Input
              id="date-to"
              type="date"
              value={to}
              onChange={(e) => onToChange(e.target.value)}
              style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}
            />
          </div>
          {showSingleDate && onSingleDateChange && (
            <div className="flex items-center space-x-2">
              <Label htmlFor="date-single" style={{ color: '#F8FAFC' }}>{singleDateLabel}</Label>
              <Input
                id="date-single"
                type="date"
                value={singleDate || ''}
                onChange={(e) => onSingleDateChange(e.target.value)}
                style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}
              />
            </div>
          )}
          {onRefresh && (
            <Button
              onClick={onRefresh}
              disabled={isLoading}
              style={{ background: 'linear-gradient(135deg, #B8944A 0%, #A8853F 100%)', color: '#0B0F12' }}
            >
              <Calendar className="w-4 h-4 mr-2" />
              Refresh
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

