import { redirect } from "next/navigation"
import { getSession } from "@/lib/auth"
import { sql } from "@/lib/db"
import { PLATFORM_LABELS, REQUEST_STATUS_LABELS } from "@/lib/types"
import type { Platform, RequestStatus } from "@/lib/types"
import { PlatformIcon } from "@/components/platform-icon"
import {
  Globe,
  FileText,
  CalendarDays,
  Users,
  TrendingUp,
  ArrowUpRight,
} from "lucide-react"
import Link from "next/link"

function StatCard({
  icon: Icon,
  label,
  value,
  href,
}: {
  icon: React.ElementType
  label: string
  value: number | string
  href: string
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-4 rounded-lg border border-border bg-card p-5 transition-colors hover:border-primary/30"
    >
      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
        <Icon className="h-5 w-5 text-primary" />
      </div>
      <div className="flex flex-1 flex-col">
        <span className="text-2xl font-bold text-card-foreground">{value}</span>
        <span className="text-sm text-muted-foreground">{label}</span>
      </div>
      <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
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

export default async function DashboardPage() {
  const session = await getSession()
  if (!session) redirect("/login")

  const [accountsResult, requestsResult, plansResult] = await Promise.all([
    sql`SELECT * FROM social_accounts WHERE user_id = ${session.id} ORDER BY platform ASC`,
    sql`SELECT * FROM requests WHERE user_id = ${session.id} ORDER BY created_at DESC LIMIT 5`,
    sql`SELECT cp.*, sa.platform, sa.username FROM content_plans cp
        LEFT JOIN social_accounts sa ON cp.social_account_id = sa.id
        WHERE cp.user_id = ${session.id} AND cp.scheduled_at >= CURRENT_DATE
        ORDER BY cp.scheduled_at ASC LIMIT 5`,
  ])

  const totalFollowers = accountsResult.reduce((sum: number, a: { followers_count: number }) => sum + a.followers_count, 0)

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Hos Geldiniz, {session.name}</h1>
        <p className="mt-1 text-sm text-muted-foreground">Sosyal medya hesaplarinizin genel bakisi</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Globe} label="Sosyal Hesap" value={accountsResult.length} href="/dashboard/accounts" />
        <StatCard icon={Users} label="Toplam Takipci" value={totalFollowers.toLocaleString("tr-TR")} href="/dashboard/accounts" />
        <StatCard icon={FileText} label="Aktif Talep" value={requestsResult.filter((r: { status: string }) => r.status !== "completed" && r.status !== "rejected").length} href="/dashboard/requests" />
        <StatCard icon={CalendarDays} label="Planli Icerik" value={plansResult.length} href="/dashboard/content-plans" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Social Accounts Summary */}
        <div className="rounded-lg border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <h2 className="font-semibold text-card-foreground">Sosyal Hesaplar</h2>
            <Link href="/dashboard/accounts" className="text-xs font-medium text-primary hover:underline">
              Tumunu Gor
            </Link>
          </div>
          {accountsResult.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-10 text-center">
              <Globe className="h-8 w-8 text-muted-foreground/40" />
              <p className="text-sm text-muted-foreground">Henuz sosyal hesap eklenmemis</p>
              <Link href="/dashboard/accounts" className="text-sm font-medium text-primary hover:underline">
                Hesap Ekle
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {accountsResult.slice(0, 5).map((account: { id: number; platform: Platform; username: string; followers_count: number; engagement_rate: string }) => (
                <div key={account.id} className="flex items-center gap-3 px-5 py-3">
                  <PlatformIcon platform={account.platform} />
                  <div className="flex flex-1 flex-col">
                    <span className="text-sm font-medium text-card-foreground">
                      {PLATFORM_LABELS[account.platform]}
                    </span>
                    <span className="text-xs text-muted-foreground">@{account.username}</span>
                  </div>
                  <div className="flex items-center gap-4 text-right">
                    <div className="flex flex-col">
                      <span className="text-sm font-semibold text-card-foreground">
                        {account.followers_count.toLocaleString("tr-TR")}
                      </span>
                      <span className="text-[10px] text-muted-foreground">takipci</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <TrendingUp className="h-3 w-3 text-success" />
                      <span className="text-xs font-medium text-success">%{account.engagement_rate}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Requests */}
        <div className="rounded-lg border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <h2 className="font-semibold text-card-foreground">Son Talepler</h2>
            <Link href="/dashboard/requests" className="text-xs font-medium text-primary hover:underline">
              Tumunu Gor
            </Link>
          </div>
          {requestsResult.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-10 text-center">
              <FileText className="h-8 w-8 text-muted-foreground/40" />
              <p className="text-sm text-muted-foreground">Henuz talep olusturulmamis</p>
              <Link href="/dashboard/requests" className="text-sm font-medium text-primary hover:underline">
                Talep Olustur
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {requestsResult.map((req: { id: number; title: string; status: RequestStatus; created_at: string }) => (
                <div key={req.id} className="flex items-center justify-between px-5 py-3">
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-card-foreground">{req.title}</span>
                    <span className="text-xs text-muted-foreground">
                      {new Date(req.created_at).toLocaleDateString("tr-TR")}
                    </span>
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
