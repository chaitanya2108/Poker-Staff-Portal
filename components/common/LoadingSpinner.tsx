"use client"

interface LoadingSpinnerProps {
  size?: "sm" | "md" | "lg"
  className?: string
}

export function LoadingSpinner({ size = "md", className = "" }: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: "h-4 w-4 border-b",
    md: "h-8 w-8 border-b-2",
    lg: "h-12 w-12 border-b-4"
  }

  return (
    <div className={`flex items-center justify-center ${className}`}>
      <div className={`animate-spin rounded-full border-yellow-400 ${sizeClasses[size]}`}></div>
    </div>
  )
}

