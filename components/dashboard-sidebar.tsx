"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  BarChart3,
  LayoutDashboard,
  Globe,
  FileText,
  CalendarDays,
  LogOut,
  User,
  PenTool,
  Video,
  MessageCircle,
  Calendar,
  CreditCard,
} from "lucide-react"
import { toast } from "sonner"

const NAV_ITEMS = [
  { href: "/dashboard", label: "Genel Bakis", icon: LayoutDashboard },
  { href: "/dashboard/accounts", label: "Sosyal Hesaplar", icon: Globe },
  { href: "/dashboard/requests", label: "Talepler", icon: FileText },
  { href: "/dashboard/designs", label: "Tasarimlar", icon: PenTool },
  { href: "/dashboard/content-plans", label: "Icerik Planlari", icon: CalendarDays },
  { href: "/dashboard/meetings", label: "Toplantılar", icon: Video },
  { href: "/dashboard/chat", label: "Mesajlar", icon: MessageCircle },
  { href: "/dashboard/calendar", label: "Takvim", icon: Calendar },
  { href: "/dashboard/subscription", label: "Abonelik", icon: CreditCard },
]

interface DashboardSidebarProps {
  userName: string
  userEmail: string
}

export function DashboardSidebar({ userName, userEmail }: DashboardSidebarProps) {
  const pathname = usePathname()
  const router = useRouter()

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" })
    toast.success("Cikis yapildi")
    router.push("/login")
  }

  return (
    <aside className="flex h-screen w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar">
      <div className="flex items-center gap-2 border-b border-sidebar-border px-5 py-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sidebar-primary">
          <BarChart3 className="h-4 w-4 text-sidebar-primary-foreground" />
        </div>
        <span className="text-base font-bold text-sidebar-foreground">SosyalTakip</span>
      </div>

      <nav className="flex flex-1 flex-col gap-1 px-3 py-4">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${isActive
                ? "bg-sidebar-accent text-sidebar-primary"
                : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                }`}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          )
        })}
      </nav>

      <div className="border-t border-sidebar-border px-3 py-3">
        <div className="flex items-center gap-3 rounded-lg px-3 py-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-sidebar-accent">
            <User className="h-4 w-4 text-sidebar-accent-foreground" />
          </div>
          <div className="flex flex-1 flex-col overflow-hidden">
            <span className="truncate text-sm font-medium text-sidebar-foreground">{userName}</span>
            <span className="truncate text-xs text-sidebar-foreground/60">{userEmail}</span>
          </div>
          <button
            onClick={handleLogout}
            className="rounded-md p-1.5 text-sidebar-foreground/60 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground"
            aria-label="Cikis yap"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </aside>
  )
}
