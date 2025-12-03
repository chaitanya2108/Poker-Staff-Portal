"use client"

import { ReactNode } from "react"
import { Label } from "@/components/ui/label"

interface FormFieldProps {
  label: string
  required?: boolean
  children: ReactNode
  error?: string
  className?: string
}

export function FormField({ label, required = false, children, error, className = "" }: FormFieldProps) {
  return (
    <div className={`space-y-2 ${className}`}>
      <Label htmlFor={label.toLowerCase().replace(/\s+/g, '-')} style={{ color: '#F8FAFC' }}>
        {label} {required && <span style={{ color: '#EF4444' }}>*</span>}
      </Label>
      {children}
      {error && (
        <p className="text-sm" style={{ color: '#EF4444' }}>{error}</p>
      )}
    </div>
  )
}

