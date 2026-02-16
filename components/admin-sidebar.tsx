"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  Shield,
  LayoutDashboard,
  Users,
  FileText,
  Globe,
  CalendarDays,
  BarChart3,
  LogOut,
  PenTool,
  Video,
  MessageCircle,
  CreditCard,
  Settings,
} from "lucide-react"
import { toast } from "sonner"

const NAV_ITEMS = [
  { href: "/admin", label: "Genel Bakis", icon: LayoutDashboard },
  { href: "/admin/users", label: "Kullanicilar", icon: Users },
  { href: "/admin/requests", label: "Talepler", icon: FileText },
  { href: "/admin/accounts", label: "Sosyal Hesaplar", icon: Globe },
  { href: "/admin/designs", label: "Tasarimlar", icon: PenTool },
  { href: "/admin/content-plans", label: "Icerik Planlari", icon: CalendarDays },
  { href: "/admin/stats", label: "Istatistikler", icon: BarChart3 },
  { href: "/admin/ads", label: "Reklamlar", icon: BarChart3 },
  { href: "/admin/meetings", label: "Toplantılar", icon: Video },
  { href: "/admin/chat", label: "Mesajlar", icon: MessageCircle },
  { href: "/admin/subscriptions", label: "Abonelikler", icon: CreditCard },
  { href: "/admin/settings", label: "Ayarlar", icon: Settings },
]

interface AdminSidebarProps {
  adminName: string
  adminEmail: string
}

export function AdminSidebar({ adminName, adminEmail }: AdminSidebarProps) {
  const pathname = usePathname()
  const router = useRouter()

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" })
    toast.success("Cikis yapildi")
    router.push("/admin/login")
  }

  return (
    <aside className="flex h-screen w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar">
      <div className="flex items-center gap-2 border-b border-sidebar-border px-5 py-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sidebar-primary">
          <Shield className="h-4 w-4 text-sidebar-primary-foreground" />
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-bold text-sidebar-foreground">SosyalTakip</span>
          <span className="text-[10px] font-medium uppercase tracking-wider text-sidebar-primary">Admin Panel</span>
        </div>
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
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-sidebar-primary/20">
            <Shield className="h-4 w-4 text-sidebar-primary" />
          </div>
          <div className="flex flex-1 flex-col overflow-hidden">
            <span className="truncate text-sm font-medium text-sidebar-foreground">{adminName}</span>
            <span className="truncate text-xs text-sidebar-foreground/60">{adminEmail}</span>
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
