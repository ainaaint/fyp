// import React from "react"
// import { DashboardNav } from "@/components/dashboard-nav"

// export default function DashboardLayout({
//   children,
// }: {
//   children: React.ReactNode
// }) {
//   return (
//     <div className="h-screen flex flex-col overflow-hidden bg-background">
//       <DashboardNav />
//       <main className="flex-1 overflow-y-auto px-6 py-4">
//         {children}
//       </main>
//     </div>
//   )
// }

import React from "react"
import { DashboardNav } from "@/components/dashboard-nav"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    /* h-screen locks the window layout so it never extends past the screen boundaries */
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-[#09090b]">
      <DashboardNav />
      {/* Changing this to a flex column container allows children components to use percentages correctly */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        {children}
      </main>
    </div>
  )
}

