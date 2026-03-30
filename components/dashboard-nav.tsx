"use client"

import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"

const navItems = [
  { label: "Home", href: "/dashboard" },
  { label: "Search", href: "/dashboard/search" },
  { label: "Reports", href: "/dashboard/reports" },
  { label: "Settings", href: "/dashboard/settings" },
]

export function DashboardNav() {
  const pathname = usePathname()

  return (
    <header className="bg-card border-b border-border px-6 py-3 flex-shrink-0">
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-3">
          <Image src="/logo.jpg" alt="Traffic Dashboard Logo" width={36} height={36} className="rounded-lg" />
          <h1 className="text-xl font-semibold text-foreground tracking-tight">Traffic Dashboard</h1>
        </div>
        <nav className="flex items-center gap-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href ||
              (item.href !== "/dashboard" && pathname.startsWith(item.href))
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "px-4 py-1.5 rounded-full text-sm font-medium transition-all",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                )}
              >
                {item.label}
              </Link>
            )
          })}
        </nav>
      </div>
    </header>
  )
}
