"use client"

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface SelectOption {
  value: string
  label: string
}

interface FormSelectProps {
  value: string
  onChange: (value: string) => void
  options: SelectOption[]
  placeholder?: string
  className?: string
}

export function FormSelect({ value, onChange, options, placeholder = "Select...", className = "" }: FormSelectProps) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className={`bg-gray-700 border-gray-600 text-white ${className}`}>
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
  )
}

