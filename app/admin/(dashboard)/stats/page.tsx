"use client"

import { useState, useEffect, useCallback } from "react"
import {
  REQUEST_TYPE_LABELS,
  REQUEST_STATUS_LABELS,
  PLATFORM_LABELS,
  CONTENT_TYPE_LABELS,
} from "@/lib/types"
import type { RequestType, RequestStatus, Platform } from "@/lib/types"
import { PlatformIcon } from "@/components/platform-icon"
import { Loader2, BarChart3, TrendingUp, PieChart, Users } from "lucide-react"
import { toast } from "sonner"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart as RePieChart,
  Pie,
  Cell,
  Legend,
} from "recharts"

const CHART_COLORS = [
  "hsl(210, 100%, 55%)",
  "hsl(168, 80%, 42%)",
  "hsl(340, 75%, 55%)",
  "hsl(43, 90%, 55%)",
  "hsl(262, 60%, 55%)",
  "hsl(20, 80%, 55%)",
]

interface StatsData {
  usersOverTime: { date: string; count: number }[]
  requestsByType: { type: RequestType; count: number }[]
  requestsByStatus: { status: RequestStatus; count: number }[]
  accountsByPlatform: { platform: Platform; count: number; total_followers: number }[]
  plansByStatus: { status: string; count: number }[]
  plansByContentType: { content_type: string; count: number }[]
  topAccountsByFollowers: { platform: Platform; username: string; followers: number; user_name: string }[]
  monthlyRequests: { month: string; count: number }[]
}

function ChartCard({
  title,
  icon: Icon,
  children,
}: {
  title: string
  icon: React.ElementType
  children: React.ReactNode
}) {
  return (
    <div className="rounded-lg border border-border bg-card p-5">
      <div className="mb-4 flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
          <Icon className="h-4 w-4 text-primary" />
        </div>
        <h2 className="text-sm font-semibold text-card-foreground">{title}</h2>
      </div>
      {children}
    </div>
  )
}

const STATUS_PLAN_LABELS: Record<string, string> = {
  draft: "Taslak",
  scheduled: "Planlanmis",
  published: "Yayinlandi",
  cancelled: "Iptal",
}

export default function AdminStatsPage() {
  const [stats, setStats] = useState<StatsData | null>(null)
  const [loading, setLoading] = useState(true)

  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/stats")
      const data = await res.json()
      setStats(data)
    } catch {
      toast.error("Istatistikler yuklenemedi")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchStats()
  }, [fetchStats])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    )
  }

  if (!stats) {
    return (
      <div className="flex flex-col items-center gap-3 py-20">
        <BarChart3 className="h-10 w-10 text-muted-foreground/40" />
        <p className="text-muted-foreground">Istatistikler yuklenemedi</p>
      </div>
    )
  }

  const requestsByTypeData = stats.requestsByType.map((r) => ({
    name: REQUEST_TYPE_LABELS[r.type] || r.type,
    value: Number(r.count),
  }))

  const requestsByStatusData = stats.requestsByStatus.map((r) => ({
    name: REQUEST_STATUS_LABELS[r.status] || r.status,
    value: Number(r.count),
  }))

  const accountsByPlatformData = stats.accountsByPlatform.map((a) => ({
    name: PLATFORM_LABELS[a.platform] || a.platform,
    hesap: Number(a.count),
    takipci: Number(a.total_followers),
  }))

  const plansByStatusData = stats.plansByStatus.map((p) => ({
    name: STATUS_PLAN_LABELS[p.status] || p.status,
    value: Number(p.count),
  }))

  const plansByContentTypeData = stats.plansByContentType.map((p) => ({
    name: CONTENT_TYPE_LABELS[p.content_type as keyof typeof CONTENT_TYPE_LABELS] || p.content_type,
    value: Number(p.count),
  }))

  const monthlyRequestsData = stats.monthlyRequests.map((m) => ({
    name: new Date(m.month).toLocaleDateString("tr-TR", { month: "short", year: "2-digit" }),
    talep: Number(m.count),
  }))

  const hasData =
    requestsByTypeData.length > 0 ||
    accountsByPlatformData.length > 0 ||
    monthlyRequestsData.length > 0

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Istatistikler</h1>
        <p className="mt-1 text-sm text-muted-foreground">Detayli analiz ve istatistikler</p>
      </div>

      {!hasData ? (
        <div className="flex flex-col items-center gap-4 rounded-lg border border-dashed border-border py-20 text-center">
          <BarChart3 className="h-12 w-12 text-muted-foreground/30" />
          <div>
            <p className="text-lg font-medium text-foreground">Henuz yeterli veri yok</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Musteriler talep ve icerik plani olusturdukca burada istatistikler gorunecek.
            </p>
          </div>
        </div>
      ) : (
        <>
          {/* Monthly Requests Bar Chart */}
          {monthlyRequestsData.length > 0 && (
            <ChartCard title="Aylik Talep Sayisi" icon={TrendingUp}>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyRequestsData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 20%, 18%)" />
                    <XAxis dataKey="name" tick={{ fill: "hsl(220, 10%, 55%)", fontSize: 12 }} />
                    <YAxis tick={{ fill: "hsl(220, 10%, 55%)", fontSize: 12 }} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(220, 25%, 10%)",
                        border: "1px solid hsl(220, 20%, 18%)",
                        borderRadius: 8,
                        color: "hsl(220, 14%, 95%)",
                      }}
                    />
                    <Bar dataKey="talep" fill={CHART_COLORS[0]} radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>
          )}

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Requests by Type Pie Chart */}
            {requestsByTypeData.length > 0 && (
              <ChartCard title="Talep Turleri Dagilimi" icon={PieChart}>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <RePieChart>
                      <Pie
                        data={requestsByTypeData}
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        dataKey="value"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      >
                        {requestsByTypeData.map((_, idx) => (
                          <Cell key={`cell-${idx}`} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(220, 25%, 10%)",
                          border: "1px solid hsl(220, 20%, 18%)",
                          borderRadius: 8,
                          color: "hsl(220, 14%, 95%)",
                        }}
                      />
                    </RePieChart>
                  </ResponsiveContainer>
                </div>
              </ChartCard>
            )}

            {/* Requests by Status */}
            {requestsByStatusData.length > 0 && (
              <ChartCard title="Talep Durumlari" icon={BarChart3}>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={requestsByStatusData} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 20%, 18%)" />
                      <XAxis type="number" tick={{ fill: "hsl(220, 10%, 55%)", fontSize: 12 }} allowDecimals={false} />
                      <YAxis type="category" dataKey="name" tick={{ fill: "hsl(220, 10%, 55%)", fontSize: 12 }} width={100} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(220, 25%, 10%)",
                          border: "1px solid hsl(220, 20%, 18%)",
                          borderRadius: 8,
                          color: "hsl(220, 14%, 95%)",
                        }}
                      />
                      <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                        {requestsByStatusData.map((_, idx) => (
                          <Cell key={`cell-${idx}`} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </ChartCard>
            )}

            {/* Accounts by Platform */}
            {accountsByPlatformData.length > 0 && (
              <ChartCard title="Platforma Gore Hesaplar" icon={BarChart3}>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={accountsByPlatformData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 20%, 18%)" />
                      <XAxis dataKey="name" tick={{ fill: "hsl(220, 10%, 55%)", fontSize: 12 }} />
                      <YAxis tick={{ fill: "hsl(220, 10%, 55%)", fontSize: 12 }} allowDecimals={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(220, 25%, 10%)",
                          border: "1px solid hsl(220, 20%, 18%)",
                          borderRadius: 8,
                          color: "hsl(220, 14%, 95%)",
                        }}
                      />
                      <Legend wrapperStyle={{ color: "hsl(220, 10%, 55%)" }} />
                      <Bar dataKey="hesap" fill={CHART_COLORS[0]} radius={[4, 4, 0, 0]} name="Hesap Sayisi" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </ChartCard>
            )}

            {/* Content Plans by Type Pie Chart */}
            {plansByContentTypeData.length > 0 && (
              <ChartCard title="Icerik Turu Dagilimi" icon={PieChart}>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <RePieChart>
                      <Pie
                        data={plansByContentTypeData}
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        dataKey="value"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      >
                        {plansByContentTypeData.map((_, idx) => (
                          <Cell key={`cell-${idx}`} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(220, 25%, 10%)",
                          border: "1px solid hsl(220, 20%, 18%)",
                          borderRadius: 8,
                          color: "hsl(220, 14%, 95%)",
                        }}
                      />
                    </RePieChart>
                  </ResponsiveContainer>
                </div>
              </ChartCard>
            )}
          </div>

          {/* Top Accounts Table */}
          {stats.topAccountsByFollowers.length > 0 && (
            <ChartCard title="En Cok Takipciye Sahip Hesaplar" icon={Users}>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Sira</th>
                      <th className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Hesap</th>
                      <th className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Musteri</th>
                      <th className="px-4 py-2.5 text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">Takipci</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {stats.topAccountsByFollowers.map((account, idx) => (
                      <tr key={idx} className="transition-colors hover:bg-muted/50">
                        <td className="px-4 py-2.5 text-sm font-bold text-primary">#{idx + 1}</td>
                        <td className="px-4 py-2.5">
                          <div className="flex items-center gap-2">
                            <PlatformIcon platform={account.platform} />
                            <div>
                              <p className="text-sm font-medium text-card-foreground">@{account.username}</p>
                              <p className="text-xs text-muted-foreground">{PLATFORM_LABELS[account.platform]}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-2.5 text-sm text-card-foreground">{account.user_name}</td>
                        <td className="px-4 py-2.5 text-right text-sm font-semibold text-card-foreground">
                          {Number(account.followers).toLocaleString("tr-TR")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </ChartCard>
          )}
        </>
      )}
    </div>
  )
}
