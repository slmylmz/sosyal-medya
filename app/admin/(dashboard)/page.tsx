import { redirect } from "next/navigation"
import { getSession } from "@/lib/auth"
import { sql } from "@/lib/db"
import { REQUEST_STATUS_LABELS } from "@/lib/types"
import type { RequestStatus } from "@/lib/types"
import { Users, Globe, FileText, CalendarDays, TrendingUp, Clock } from "lucide-react"
import Link from "next/link"

function StatCard({
  icon: Icon,
  label,
  value,
  subtext,
  href,
}: {
  icon: React.ElementType
  label: string
  value: number | string
  subtext?: string
  href: string
}) {
  return (
    <Link href={href} className="flex flex-col gap-3 rounded-lg border border-border bg-card p-5 transition-colors hover:border-primary/30">
      <div className="flex items-center justify-between">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
          <Icon className="h-5 w-5 text-primary" />
        </div>
        {subtext && <span className="text-xs text-muted-foreground">{subtext}</span>}
      </div>
      <div>
        <p className="text-3xl font-bold text-card-foreground">{value}</p>
        <p className="text-sm text-muted-foreground">{label}</p>
      </div>
    </Link>
  )
}

function StatusBadge({ status }: { status: RequestStatus }) {
  const colors: Record<RequestStatus, string> = {
    pending: "bg-warning/10 text-warning",
    in_progress: "bg-primary/10 text-primary",
    completed: "bg-success/10 text-success",
    rejected: "bg-destructive/10 text-destructive",
  }
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${colors[status]}`}>
      {REQUEST_STATUS_LABELS[status]}
    </span>
  )
}

export default async function AdminDashboardPage() {
  const session = await getSession()
  if (!session || session.role !== "admin") redirect("/admin/login")

  const [usersResult, accountsResult, requestsResult, plansResult, recentUsersResult, pendingRequestsResult] =
    await Promise.all([
      sql`SELECT COUNT(*) as count FROM users WHERE role = 'customer'`,
      sql`SELECT COUNT(*) as count FROM social_accounts`,
      sql`SELECT COUNT(*) as count FROM requests`,
      sql`SELECT COUNT(*) as count FROM content_plans`,
      sql`SELECT id, full_name as name, email, company_name as company, created_at FROM users WHERE role = 'customer' ORDER BY created_at DESC LIMIT 5`,
      sql`SELECT r.*, u.full_name as user_name, u.email as user_email FROM requests r LEFT JOIN users u ON r.user_id = u.id WHERE r.status = 'pending' ORDER BY r.created_at DESC LIMIT 5`,
    ])

  const pendingCount = (await sql`SELECT COUNT(*) as count FROM requests WHERE status = 'pending'`)[0].count

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Admin Paneli</h1>
        <p className="mt-1 text-sm text-muted-foreground">Genel yonetim bakisi</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Users} label="Toplam Musteri" value={usersResult[0].count} href="/admin/users" />
        <StatCard icon={Globe} label="Sosyal Hesap" value={accountsResult[0].count} href="/admin/accounts" />
        <StatCard icon={FileText} label="Toplam Talep" value={requestsResult[0].count} subtext={`${pendingCount} beklemede`} href="/admin/requests" />
        <StatCard icon={CalendarDays} label="Icerik Plani" value={plansResult[0].count} href="/admin/content-plans" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Users */}
        <div className="rounded-lg border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <h2 className="font-semibold text-card-foreground">Son Kayit Olan Musteriler</h2>
            <Link href="/admin/users" className="text-xs font-medium text-primary hover:underline">
              Tumunu Gor
            </Link>
          </div>
          {recentUsersResult.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-10">
              <Users className="h-8 w-8 text-muted-foreground/40" />
              <p className="text-sm text-muted-foreground">Henuz musteri yok</p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {recentUsersResult.map((user: { id: number; name: string; email: string; company: string | null; created_at: string }) => (
                <div key={user.id} className="flex items-center justify-between px-5 py-3">
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-card-foreground">{user.name}</span>
                    <span className="text-xs text-muted-foreground">{user.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    {new Date(user.created_at).toLocaleDateString("tr-TR")}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pending Requests */}
        <div className="rounded-lg border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <div className="flex items-center gap-2">
              <h2 className="font-semibold text-card-foreground">Bekleyen Talepler</h2>
              {Number(pendingCount) > 0 && (
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-warning/20 text-[10px] font-bold text-warning">
                  {pendingCount}
                </span>
              )}
            </div>
            <Link href="/admin/requests" className="text-xs font-medium text-primary hover:underline">
              Tumunu Gor
            </Link>
          </div>
          {pendingRequestsResult.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-10">
              <FileText className="h-8 w-8 text-muted-foreground/40" />
              <p className="text-sm text-muted-foreground">Bekleyen talep yok</p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {pendingRequestsResult.map((req: { id: number; title: string; user_name: string; status: RequestStatus; created_at: string }) => (
                <div key={req.id} className="flex items-center justify-between px-5 py-3">
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-card-foreground">{req.title}</span>
                    <span className="text-xs text-muted-foreground">{req.user_name}</span>
                  </div>
                  <StatusBadge status={req.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
