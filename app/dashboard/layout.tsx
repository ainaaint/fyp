// // import React from "react"
// // import { DashboardNav } from "@/components/dashboard-nav"

// // export default function DashboardLayout({
// //   children,
// // }: {
// //   children: React.ReactNode
// // }) {

// //   return (
// //     /* h-screen locks the window layout so it never extends past the screen boundaries */
// //     <div className="h-screen w-screen flex flex-col overflow-hidden bg-[#09090b]">
// //       <DashboardNav />
// //       {/* Changing this to a flex column container allows children components to use percentages correctly */}
// //       <main className="flex-1 flex flex-col overflow-hidden relative">
// //         {children}
// //       </main>
// //     </div>
// //   )
// // }
// "use client"

// import React, { useEffect, useState } from "react"
// import { useRouter } from "next/navigation"
// import { DashboardNav } from "@/components/dashboard-nav"

// export default function DashboardLayout({
//   children,
// }: {
//   children: React.ReactNode
// }) {
//   const router = useRouter()
//   const [isAuthenticated, setIsAuthenticated] = useState(false)

//   useEffect(() => {
//     const role = localStorage.getItem("userRole")
//     if (!role) {
//       router.push("/")
//     } else {
//       setIsAuthenticated(true)
//     }
//   }, [router])

//   if (!isAuthenticated) {
//     return <div className="h-screen w-screen bg-background" />// Brief loading state during redirect
//   }

//   return (
//     /* h-screen locks the window layout so it never extends past the screen boundaries */
//     <div className="h-screen w-screen flex flex-col overflow-hidden bg-background">
//       <DashboardNav />
//       {/* Changing this to a flex column container allows children components to use percentages correctly */}
//       <main className="flex-1 flex flex-col overflow-hidden relative">
//         {children}
//       </main>
//     </div>
//   )
// }

"use client"

import React, { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { DashboardNav } from "@/components/dashboard-nav"
import { ProcessingProvider } from "@/context/ProcessingContext"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  useEffect(() => {
    const role = localStorage.getItem("userRole")
    if (!role) {
      router.push("/")
    } else {
      setIsAuthenticated(true)
    }
  }, [router])

  if (!isAuthenticated) {
    return <div className="h-screen w-screen bg-background" />
  }

  return (
    <ProcessingProvider>
      <div className="h-screen w-screen flex flex-col overflow-hidden bg-background">
        <DashboardNav />
        <main className="flex-1 flex flex-col overflow-hidden relative">
          {children}
        </main>
      </div>
    </ProcessingProvider>
  )
}