"use client"

import { useState, useEffect, useCallback } from "react"
import {
  PLATFORM_LABELS,
  CONTENT_TYPE_LABELS,
} from "@/lib/types"
import type { Platform, ContentPlan } from "@/lib/types"
import { PlatformIcon } from "@/components/platform-icon"
import { Loader2, CalendarDays, Search, X, Trash2 } from "lucide-react"
import { toast } from "sonner"

type PlanStatus = ContentPlan["status"]

const STATUS_LABELS: Record<PlanStatus, string> = {
  draft: "Taslak",
  scheduled: "Planlanmis",
  published: "Yayinlandi",
  cancelled: "Iptal",
}

function PlanStatusBadge({ status }: { status: PlanStatus }) {
  const colors: Record<PlanStatus, string> = {
    draft: "bg-muted text-muted-foreground",
    scheduled: "bg-primary/10 text-primary",
    published: "bg-success/10 text-success",
    cancelled: "bg-destructive/10 text-destructive",
  }
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${colors[status]}`}>
      {STATUS_LABELS[status]}
    </span>
  )
}

interface AdminContentPlan extends ContentPlan {
  user_name?: string
}

function EditPlanModal({
  plan,
  onClose,
  onSaved,
}: {
  plan: AdminContentPlan | null
  onClose: () => void
  onSaved: () => void
}) {
  const [status, setStatus] = useState<PlanStatus>("draft")
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (plan) {
      setStatus(plan.status)
    }
  }, [plan])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!plan) return
    setLoading(true)
    try {
      const res = await fetch("/api/content-plans", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: plan.id, status }),
      })
      if (!res.ok) {
        toast.error("Guncelleme basarisiz")
        return
      }
      toast.success("Plan guncellendi")
      onSaved()
      onClose()
    } catch {
      toast.error("Bir hata olustu")
    } finally {
      setLoading(false)
    }
  }

  if (!plan) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-lg border border-border bg-card p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-card-foreground">Plan Durumu Guncelle</h2>
          <button onClick={onClose} className="rounded-md p-1 text-muted-foreground hover:text-foreground">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mb-4 rounded-md bg-muted p-4">
          <p className="text-sm font-medium text-card-foreground">{plan.title}</p>
          {plan.description && <p className="mt-1 text-sm text-muted-foreground">{plan.description}</p>}
          <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <span>Musteri: {plan.user_name}</span>
            <span>Tur: {CONTENT_TYPE_LABELS[plan.content_type]}</span>
            <span>Tarih: {new Date(plan.scheduled_at).toLocaleDateString("tr-TR")}</span>
            {plan.platform && <span>Platform: {PLATFORM_LABELS[plan.platform]}</span>}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-card-foreground">Durum</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as PlanStatus)}
              className="rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
            >
              <option value="draft">Taslak</option>
              <option value="scheduled">Planlanmis</option>
              <option value="published">Yayinlandi</option>
              <option value="cancelled">Iptal</option>
            </select>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Guncelle
          </button>
        </form>
      </div>
    </div>
  )
}

export default function AdminContentPlansPage() {
  const [plans, setPlans] = useState<AdminContentPlan[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedPlan, setSelectedPlan] = useState<AdminContentPlan | null>(null)
  const [search, setSearch] = useState("")
  const [filterStatus, setFilterStatus] = useState<PlanStatus | "all">("all")

  const fetchPlans = useCallback(async () => {
    try {
      const res = await fetch("/api/content-plans")
      const data = await res.json()
      setPlans(data.plans || [])
    } catch {
      toast.error("Planlar yuklenemedi")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchPlans()
  }, [fetchPlans])

  const filteredPlans = plans.filter((p) => {
    const matchSearch =
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      (p.user_name || "").toLowerCase().includes(search.toLowerCase()) ||
      (p.username || "").toLowerCase().includes(search.toLowerCase())
    const matchStatus = filterStatus === "all" || p.status === filterStatus
    return matchSearch && matchStatus
  })

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Icerik Planlari Yonetimi</h1>
        <p className="mt-1 text-sm text-muted-foreground">Tum musterilerin icerik paylaşim planlarini yonetin</p>
      </div>

      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Plan, musteri veya hesap ara..."
            className="w-full rounded-lg border border-input bg-card py-2.5 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
          />
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value as PlanStatus | "all")}
          className="rounded-lg border border-input bg-card px-3 py-2.5 text-sm text-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
        >
          <option value="all">Tum Durumlar</option>
          <option value="draft">Taslak</option>
          <option value="scheduled">Planlanmis</option>
          <option value="published">Yayinlandi</option>
          <option value="cancelled">Iptal</option>
        </select>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      ) : filteredPlans.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border py-16 text-center">
          <CalendarDays className="h-10 w-10 text-muted-foreground/40" />
          <p className="text-muted-foreground">Icerik plani bulunamadi</p>
        </div>
      ) : (
        <div className="rounded-lg border border-border bg-card">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Baslik</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Musteri</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Hesap</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Tur</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Tarih</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Durum</th>
                  <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">Islemler</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredPlans.map((plan) => (
                  <tr
                    key={plan.id}
                    className="cursor-pointer transition-colors hover:bg-muted/50"
                  >
                    <td className="px-5 py-3" onClick={() => setSelectedPlan(plan)}>
                      <div className="flex flex-col">
                        <span className="text-sm font-medium text-card-foreground">{plan.title}</span>
                        {plan.description && (
                          <span className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">{plan.description}</span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3 text-sm text-card-foreground" onClick={() => setSelectedPlan(plan)}>
                      {plan.user_name || "-"}
                    </td>
                    <td className="px-5 py-3" onClick={() => setSelectedPlan(plan)}>
                      {plan.platform ? (
                        <div className="flex items-center gap-2">
                          <PlatformIcon platform={plan.platform} />
                          <span className="text-sm text-card-foreground">@{plan.username}</span>
                        </div>
                      ) : (
                        <span className="text-sm text-muted-foreground">-</span>
                      )}
                    </td>
                    <td className="px-5 py-3 text-sm text-card-foreground" onClick={() => setSelectedPlan(plan)}>
                      {CONTENT_TYPE_LABELS[plan.content_type]}
                    </td>
                    <td className="px-5 py-3 text-sm text-muted-foreground" onClick={() => setSelectedPlan(plan)}>
                      {new Date(plan.scheduled_at).toLocaleDateString("tr-TR")}
                    </td>
                    <td className="px-5 py-3" onClick={() => setSelectedPlan(plan)}>
                      <PlanStatusBadge status={plan.status} />
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end">
                        <button
                          onClick={async (e) => {
                            e.stopPropagation()
                            if (!confirm("Bu plani silmek istediginize emin misiniz?")) return
                            try {
                              await fetch(`/api/content-plans?id=${plan.id}`, { method: "DELETE" })
                              toast.success("Plan silindi")
                              fetchPlans()
                            } catch {
                              toast.error("Silinemedi")
                            }
                          }}
                          className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                          aria-label="Plani sil"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <EditPlanModal
        plan={selectedPlan}
        onClose={() => setSelectedPlan(null)}
        onSaved={fetchPlans}
      />
    </div>
  )
}
