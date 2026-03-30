import React from "react"
import { DashboardNav } from "@/components/dashboard-nav"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="h-screen flex flex-col overflow-hidden bg-background">
      <DashboardNav />
      <main className="flex-1 overflow-y-auto px-6 py-4">
        {children}
      </main>
    </div>
  )
}
