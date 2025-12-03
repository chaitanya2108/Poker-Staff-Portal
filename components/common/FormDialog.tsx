"use client"

import { ReactNode } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"

interface FormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: string
  children: ReactNode
  onSubmit: () => void
  submitLabel?: string
  cancelLabel?: string
  submitVariant?: "default" | "yellow" | "green" | "red"
  isLoading?: boolean
  disabled?: boolean
}

export function FormDialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  onSubmit,
  submitLabel = "Submit",
  cancelLabel = "Cancel",
  submitVariant = "default",
  isLoading = false,
  disabled = false
}: FormDialogProps) {
  const variantStyles = {
    default: "bg-blue-600 hover:bg-blue-700 text-white",
    yellow: "bg-yellow-600 hover:bg-yellow-700 text-gray-900",
    green: "bg-green-600 hover:bg-green-700 text-white",
    red: "bg-red-600 hover:bg-red-700 text-white"
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-gray-800 border-gray-700 text-white max-w-md">
        <DialogHeader>
          <DialogTitle style={{ color: '#D4AA5A' }}>{title}</DialogTitle>
          {description && (
            <DialogDescription style={{ color: '#94A3B8' }}>
              {description}
            </DialogDescription>
          )}
        </DialogHeader>
        <div className="space-y-4 py-4">
          {children}
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="border-gray-600 text-gray-200 hover:bg-gray-700"
            disabled={isLoading}
          >
            {cancelLabel}
          </Button>
          <Button
            onClick={onSubmit}
            disabled={isLoading || disabled}
            className={variantStyles[submitVariant]}
          >
            {isLoading ? 'Loading...' : submitLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

