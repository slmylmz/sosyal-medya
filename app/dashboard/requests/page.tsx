"use client"

import { useState, useEffect, useCallback } from "react"
import {
  REQUEST_TYPE_LABELS,
  REQUEST_STATUS_LABELS,
  PLATFORM_LABELS,
} from "@/lib/types"
import type { RequestType, RequestStatus, Platform, ServiceRequest } from "@/lib/types"
import { Plus, Loader2, FileText, X, Camera, FileImage, Film } from "lucide-react"
import { toast } from "sonner"
import { NewRequestModal } from "@/components/new-request-modal"

interface Subscription {
  monthly_shoots: number
  monthly_posts: number
  monthly_stories: number
  shoots_used: number
  posts_used: number
  stories_used: number
  plan_name: string
}

function QuotaBar({ label, icon: Icon, used, total, color }: { label: string; icon: any; used: number; total: number; color: string }) {
  const pct = total > 0 ? Math.min((used / total) * 100, 100) : 0
  return (
    <div className="flex items-center gap-3 rounded-lg border border-border bg-card p-3">
      <Icon className={`h-4 w-4 ${color}`} />
      <div className="flex-1">
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs font-medium text-card-foreground">{label}</span>
          <span className="text-xs text-muted-foreground">{used}/{total}</span>
        </div>
        <div className="w-full bg-muted rounded-full h-1.5">
          <div className={`h-1.5 rounded-full transition-all ${pct >= 100 ? "bg-red-500" : pct >= 80 ? "bg-yellow-500" : color.replace("text-", "bg-")}`} style={{ width: `${pct}%` }} />
        </div>
      </div>
    </div>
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

export default function RequestsPage() {
  const [requests, setRequests] = useState<ServiceRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [subscription, setSubscription] = useState<Subscription | null>(null)

  const fetchData = useCallback(async () => {
    try {
      const [reqRes, subRes] = await Promise.all([
        fetch("/api/requests"),
        fetch("/api/subscriptions"),
      ])
      const reqData = await reqRes.json()
      const subData = await subRes.json()
      setRequests(reqData.requests || [])
      setSubscription(subData.subscription || null)
    } catch {
      toast.error("Talepler yuklenemedi")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Talepler</h1>
          <p className="mt-1 text-sm text-muted-foreground">Taleplerinizi olusturun ve takip edin</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" />
          Yeni Talep
        </button>
      </div>

      {/* Quota Status Bars */}
      {subscription && (
        <div className="grid gap-3 md:grid-cols-3">
          <QuotaBar label="Çekim Hakkı" icon={Camera} used={subscription.shoots_used} total={subscription.monthly_shoots} color="text-purple-500" />
          <QuotaBar label="Gönderi Hakkı" icon={FileImage} used={subscription.posts_used} total={subscription.monthly_posts} color="text-blue-500" />
          <QuotaBar label="Hikaye Hakkı" icon={Film} used={subscription.stories_used} total={subscription.monthly_stories} color="text-orange-500" />
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      ) : requests.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border py-16 text-center">
          <FileText className="h-10 w-10 text-muted-foreground/40" />
          <p className="text-muted-foreground">Henuz talep olusturulmamis</p>
          <button onClick={() => setShowModal(true)} className="text-sm font-medium text-primary hover:underline">
            Ilk talebinizi olusturun
          </button>
        </div>
      ) : (
        <div className="rounded-lg border border-border bg-card">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Baslik
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Tur
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Platform
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Durum
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Tarih
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {requests.map((req) => (
                  <tr key={req.id} className="transition-colors hover:bg-muted/50">
                    <td className="px-5 py-3">
                      <div className="flex flex-col">
                        <span className="text-sm font-medium text-card-foreground">{req.title}</span>
                        <span className="line-clamp-1 text-xs text-muted-foreground">{req.description}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-sm text-card-foreground">
                      {REQUEST_TYPE_LABELS[req.type]}
                    </td>
                    <td className="px-5 py-3 text-sm text-card-foreground">
                      {req.platform ? PLATFORM_LABELS[req.platform] : "-"}
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge status={req.status} />
                    </td>
                    <td className="px-5 py-3 text-sm text-muted-foreground">
                      {new Date(req.created_at).toLocaleDateString("tr-TR")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <NewRequestModal open={showModal} onClose={() => setShowModal(false)} onCreated={fetchData} />
    </div>
  )
}
