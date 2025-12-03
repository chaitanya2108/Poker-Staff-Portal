"use client"

import { Badge } from "@/components/ui/badge"
import { LucideIcon } from "lucide-react"

export type StatusBadgeVariant = "success" | "warning" | "error" | "info" | "active" | "inactive" | "pending" | "approved" | "rejected"

interface StatusBadgeProps {
  status: string
  variant?: StatusBadgeVariant
  icon?: LucideIcon
  className?: string
}

const variantStyles: Record<StatusBadgeVariant, string> = {
  success: "bg-green-600 text-white",
  warning: "bg-yellow-600 text-white",
  error: "bg-red-600 text-white",
  info: "bg-blue-600 text-white",
  active: "bg-green-600 text-white",
  inactive: "bg-red-600 text-white",
  pending: "bg-yellow-600 text-white",
  approved: "bg-green-600 text-white",
  rejected: "bg-red-600 text-white"
}

const statusVariantMap: Record<string, StatusBadgeVariant> = {
  'active': 'active',
  'inactive': 'inactive',
  'pending': 'pending',
  'approved': 'approved',
  'rejected': 'rejected',
  'completed': 'success',
  'preparing': 'warning',
  'ready': 'info',
  'cancelled': 'error',
  'sent': 'success',
  'failed': 'error',
  'waiting': 'warning',
  'seated': 'success',
  'available': 'info'
}

export function StatusBadge({ status, variant, icon: Icon, className = "" }: StatusBadgeProps) {
  const badgeVariant = variant || statusVariantMap[status.toLowerCase()] || 'info'
  const badgeClass = variantStyles[badgeVariant]

  return (
    <Badge className={`${badgeClass} ${className}`}>
      {Icon && <Icon className="w-3 h-3 mr-1" />}
      <span>{status}</span>
    </Badge>
  )
}

