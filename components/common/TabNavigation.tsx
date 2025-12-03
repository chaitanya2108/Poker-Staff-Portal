"use client"

import { ReactNode } from "react"

interface Tab {
  id: string
  label: string
  count?: number
  icon?: ReactNode
}

interface TabNavigationProps {
  tabs: Tab[]
  activeTab: string
  onTabChange: (tabId: string) => void
  className?: string
}

export function TabNavigation({ tabs, activeTab, onTabChange, className = "" }: TabNavigationProps) {
  return (
    <div className={`flex space-x-2 ${className}`}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          className={`px-6 py-3 rounded-lg font-medium flex items-center space-x-2 transition-colors ${
            activeTab === tab.id
              ? 'bg-blue-600 text-white'
              : 'bg-gray-800 text-white hover:bg-gray-700'
          }`}
        >
          {tab.icon && <span>{tab.icon}</span>}
          <span>
            {tab.label}
            {tab.count !== undefined && ` (${tab.count})`}
          </span>
        </button>
      ))}
    </div>
  )
}

