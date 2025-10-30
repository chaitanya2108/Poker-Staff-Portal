"use client"

import WorkingStaffChat from "@/components/WorkingStaffChat"

export default function ChatPage() {
  return (
    <div className="w-full max-w-none overflow-x-hidden min-h-screen p-6">
      <WorkingStaffChat staffId="101" staffName="GRE Staff" />
    </div>
  )
}
