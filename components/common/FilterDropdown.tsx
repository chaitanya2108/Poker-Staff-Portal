"use client"

import { Filter } from "lucide-react"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface FilterOption {
  value: string
  label: string
}

interface FilterDropdownProps {
  label: string
  value: string
  onChange: (value: string) => void
  options: FilterOption[]
  placeholder?: string
  showIcon?: boolean
  className?: string
}

export function FilterDropdown({
  label,
  value,
  onChange,
  options,
  placeholder = "Select...",
  showIcon = true,
  className = ""
}: FilterDropdownProps) {
  return (
    <div className={`flex items-center space-x-2 ${className}`}>
      {showIcon && <Filter className="w-4 h-4" style={{ color: '#94A3B8' }} />}
      <Label htmlFor="filter" style={{ color: '#F8FAFC' }}>{label}:</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger
          id="filter"
          className="w-[180px] bg-gray-700 border-gray-600 text-white"
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent className="bg-gray-700 border-gray-600">
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value} style={{ color: '#F8FAFC' }}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

