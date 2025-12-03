"use client"

import { Button } from "@/components/ui/button"
import { Eye, Edit, Trash2, LucideIcon } from "lucide-react"

interface ActionButtonsProps {
  onView?: () => void
  onEdit?: () => void
  onDelete?: () => void
  customActions?: Array<{
    icon: LucideIcon
    onClick: () => void
    label?: string
    variant?: "default" | "warning" | "danger"
  }>
  size?: "sm" | "icon"
}

export function ActionButtons({ onView, onEdit, onDelete, customActions, size = "icon" }: ActionButtonsProps) {
  const buttonClass = "transition-colors"
  const defaultColor = '#F8FAFC'
  const hoverColor = '#D4AA5A'
  const dangerColor = '#EF4444'
  const dangerHoverColor = '#DC2626'

  return (
    <div className="flex items-center space-x-2">
      {onView && (
        <Button
          variant="ghost"
          size={size}
          className={buttonClass}
          style={{ color: defaultColor }}
          onMouseEnter={(e) => e.currentTarget.style.color = hoverColor}
          onMouseLeave={(e) => e.currentTarget.style.color = defaultColor}
          onClick={onView}
          title="View"
        >
          <Eye className="w-4 h-4" />
        </Button>
      )}
      {onEdit && (
        <Button
          variant="ghost"
          size={size}
          className={buttonClass}
          style={{ color: defaultColor }}
          onMouseEnter={(e) => e.currentTarget.style.color = hoverColor}
          onMouseLeave={(e) => e.currentTarget.style.color = defaultColor}
          onClick={onEdit}
          title="Edit"
        >
          <Edit className="w-4 h-4" />
        </Button>
      )}
      {customActions?.map((action, index) => {
        const ActionIcon = action.icon
        const isDanger = action.variant === "danger"
        const isWarning = action.variant === "warning"
        const color = isDanger ? dangerColor : isWarning ? '#F59E0B' : defaultColor
        const hoverColorValue = isDanger ? dangerHoverColor : isWarning ? '#D97706' : hoverColor

        return (
          <Button
            key={index}
            variant="ghost"
            size={size}
            className={buttonClass}
            style={{ color }}
            onMouseEnter={(e) => e.currentTarget.style.color = hoverColorValue}
            onMouseLeave={(e) => e.currentTarget.style.color = color}
            onClick={action.onClick}
            title={action.label}
          >
            <ActionIcon className="w-4 h-4" />
          </Button>
        )
      })}
      {onDelete && (
        <Button
          variant="ghost"
          size={size}
          className={buttonClass}
          style={{ color: dangerColor }}
          onMouseEnter={(e) => e.currentTarget.style.color = dangerHoverColor}
          onMouseLeave={(e) => e.currentTarget.style.color = dangerColor}
          onClick={onDelete}
          title="Delete"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      )}
    </div>
  )
}

