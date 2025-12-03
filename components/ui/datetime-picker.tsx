"use client"

import * as React from "react"
import { Calendar, Clock } from "lucide-react"
import { Input } from "./input"
import { Label } from "./label"
import { cn } from "@/lib/utils"

interface DateTimePickerProps {
  value: string
  onChange: (value: string) => void
  label?: string
  id?: string
  placeholder?: string
  className?: string
  style?: React.CSSProperties
}

export function DateTimePicker({
  value,
  onChange,
  label,
  id,
  placeholder = "Select date and time",
  className,
  style,
}: DateTimePickerProps) {
  const [showPicker, setShowPicker] = React.useState(false)
  
  // Parse the value to extract date and time
  const parseValue = React.useCallback((val: string) => {
    if (!val) return { date: '', time: '' }
    
    // Handle ISO string format (YYYY-MM-DDTHH:MM:SS or YYYY-MM-DDTHH:MM)
    if (val.includes('T')) {
      const parts = val.split('T')
      const date = parts[0] || ''
      let time = parts[1] || ''
      // Remove seconds if present (HH:MM:SS -> HH:MM)
      if (time.includes(':')) {
        const timeParts = time.split(':')
        time = `${timeParts[0]}:${timeParts[1]}`
      }
      return { date, time }
    }
    
    // Try to parse as Date object
    try {
      const date = new Date(val)
      if (!isNaN(date.getTime())) {
        const dateStr = date.toISOString().split('T')[0]
        const timeStr = date.toTimeString().split(' ')[0].substring(0, 5) // HH:MM
        return { date: dateStr, time: timeStr }
      }
    } catch {
      // Ignore parsing errors
    }
    
    return { date: '', time: '' }
  }, [])

  const parsed = parseValue(value)
  const [dateValue, setDateValue] = React.useState(parsed.date)
  const [timeValue, setTimeValue] = React.useState(parsed.time)

  React.useEffect(() => {
    const { date, time } = parseValue(value)
    setDateValue(date)
    setTimeValue(time)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newDate = e.target.value
    setDateValue(newDate)
    const currentTime = timeValue || '00:00'
    if (newDate) {
      onChange(`${newDate}T${currentTime}`)
    }
  }

  const handleTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = e.target.value
    setTimeValue(newTime)
    const currentDate = dateValue || new Date().toISOString().split('T')[0]
    if (newTime) {
      onChange(`${currentDate}T${newTime}`)
    }
  }

  const inputRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (inputRef.current && !inputRef.current.contains(event.target as Node)) {
        setShowPicker(false)
      }
    }

    if (showPicker) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [showPicker])

  return (
    <div className="space-y-2" ref={inputRef}>
      {label && (
        <Label htmlFor={id} style={{ color: '#F8FAFC' }}>
          {label}
        </Label>
      )}
      <div className="relative">
        <div
          className={cn(
            "flex items-center gap-2 px-3 py-2 rounded-md border cursor-pointer",
            className
          )}
          style={{
            backgroundColor: '#0B0F12',
            borderColor: '#2A2A2A',
            color: '#F8FAFC',
            ...style,
          }}
          onClick={() => setShowPicker(!showPicker)}
        >
          <Calendar className="w-4 h-4" style={{ color: '#D4AA5A' }} />
          <input
            id={id}
            type="text"
            readOnly
            value={(() => {
              // Use the state values directly for display
              if (dateValue) {
                try {
                  const [year, month, day] = dateValue.split('-')
                  const displayTime = timeValue || '00:00'
                  return `${month}/${day}/${year} ${displayTime}`
                } catch {
                  return placeholder
                }
              }
              return placeholder
            })()}
            placeholder={placeholder}
            className="flex-1 bg-transparent border-none outline-none cursor-pointer"
            style={{ color: value ? '#F8FAFC' : '#94A3B8' }}
          />
          <Clock className="w-4 h-4" style={{ color: '#D4AA5A' }} />
        </div>
        
        {showPicker && (
          <div
            className="absolute z-50 mt-2 p-4 rounded-lg border shadow-lg"
            style={{
              backgroundColor: '#13161B',
              borderColor: '#2A2A2A',
              minWidth: '300px',
            }}
          >
            <div className="space-y-4">
              <div className="space-y-2">
                <Label style={{ color: '#F8FAFC', fontSize: '14px' }}>Date</Label>
                <Input
                  type="date"
                  value={dateValue}
                  onChange={handleDateChange}
                  style={{
                    backgroundColor: '#0B0F12',
                    borderColor: '#2A2A2A',
                    color: '#F8FAFC',
                  }}
                />
              </div>
              <div className="space-y-2">
                <Label style={{ color: '#F8FAFC', fontSize: '14px' }}>Time</Label>
                <Input
                  type="time"
                  value={timeValue}
                  onChange={handleTimeChange}
                  style={{
                    backgroundColor: '#0B0F12',
                    borderColor: '#2A2A2A',
                    color: '#F8FAFC',
                  }}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

