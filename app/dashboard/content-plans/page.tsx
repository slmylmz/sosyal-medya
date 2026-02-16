"use client"

import { useState, useEffect, useCallback } from "react"
import { PLATFORM_LABELS, CONTENT_TYPE_LABELS } from "@/lib/types"
import type { Platform, SocialAccount, ContentPlan } from "@/lib/types"
import { PlatformIcon } from "@/components/platform-icon"
import { Plus, Loader2, CalendarDays, Trash2, X } from "lucide-react"
import { toast } from "sonner"

const CONTENT_TYPES: ContentPlan["content_type"][] = ["story", "post", "reel", "video", "tweet", "article"]

function StatusBadge({ status }: { status: ContentPlan["status"] }) {
  const colors: Record<ContentPlan["status"], string> = {
    draft: "bg-muted text-muted-foreground",
    scheduled: "bg-primary/10 text-primary",
    published: "bg-success/10 text-success",
    cancelled: "bg-destructive/10 text-destructive",
  }
  const labels: Record<ContentPlan["status"], string> = {
    draft: "Taslak",
    scheduled: "Planlanmis",
    published: "Yayinlandi",
    cancelled: "Iptal",
  }
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${colors[status]}`}>
      {labels[status]}
    </span>
  )
}

function NewPlanModal({
  open,
  onClose,
  onCreated,
  accounts,
}: {
  open: boolean
  onClose: () => void
  onCreated: () => void
  accounts: SocialAccount[]
}) {
  const [accountId, setAccountId] = useState("")
  const [title, setTitle] = useState("")
  const [contentType, setContentType] = useState<ContentPlan["content_type"]>("post")
  const [scheduledDate, setScheduledDate] = useState("")
  const [description, setDescription] = useState("")
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch("/api/content-plans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          social_account_id: Number(accountId),
          title,
          content_type: contentType,
          scheduled_at: scheduledDate,
          description,
        }),
      })
      if (!res.ok) {
        const data = await res.json()
        toast.error(data.error || "Plan olusturulamadi")
        return
      }
      toast.success("Icerik plani olusturuldu")
      onCreated()
      onClose()
      setTitle("")
      setDescription("")
      setScheduledDate("")
    } catch {
      toast.error("Bir hata olustu")
    } finally {
      setLoading(false)
    }
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-lg border border-border bg-card p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-card-foreground">Yeni Icerik Plani</h2>
          <button onClick={onClose} className="rounded-md p-1 text-muted-foreground hover:text-foreground">
            <X className="h-4 w-4" />
          </button>
        </div>
        {accounts.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            Oncelikle bir sosyal hesap eklemelisiniz.
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-card-foreground">Sosyal Hesap</label>
              <select
                required
                value={accountId}
                onChange={(e) => setAccountId(e.target.value)}
                className="rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
              >
                <option value="">Hesap secin</option>
                {accounts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {PLATFORM_LABELS[a.platform]} - @{a.username}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-card-foreground">Baslik</label>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
                placeholder="Icerik basligi"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-card-foreground">Icerik Turu</label>
                <select
                  value={contentType}
                  onChange={(e) => setContentType(e.target.value as ContentPlan["content_type"])}
                  className="rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
                >
                  {CONTENT_TYPES.map((ct) => (
                    <option key={ct} value={ct}>{CONTENT_TYPE_LABELS[ct]}</option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-card-foreground">Tarih</label>
                <input
                  type="date"
                  required
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  className="rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
                />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-card-foreground">Aciklama</label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
                placeholder="Icerik detaylari..."
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Plan Olustur
            </button>
          </form>
        )}
      </div>
    </div>
  )
}

export default function ContentPlansPage() {
  const [plans, setPlans] = useState<ContentPlan[]>([])
  const [accounts, setAccounts] = useState<SocialAccount[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)

  const fetchData = useCallback(async () => {
    try {
      const [plansRes, accountsRes] = await Promise.all([
        fetch("/api/content-plans"),
        fetch("/api/social-accounts"),
      ])
      const plansData = await plansRes.json()
      const accountsData = await accountsRes.json()
      setPlans(plansData.plans || [])
      setAccounts(accountsData.accounts || [])
    } catch {
      toast.error("Veriler yuklenemedi")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  async function handleDelete(id: number) {
    if (!confirm("Bu plani silmek istediginize emin misiniz?")) return
    try {
      await fetch(`/api/content-plans?id=${id}`, { method: "DELETE" })
      toast.success("Plan silindi")
      fetchData()
    } catch {
      toast.error("Silinemedi")
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Icerik Planlari</h1>
          <p className="mt-1 text-sm text-muted-foreground">Hikaye, gonderi ve reel paylasim planlariniz</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" />
          Yeni Plan
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      ) : plans.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border py-16 text-center">
          <CalendarDays className="h-10 w-10 text-muted-foreground/40" />
          <p className="text-muted-foreground">Henuz icerik plani olusturulmamis</p>
          <button onClick={() => setShowModal(true)} className="text-sm font-medium text-primary hover:underline">
            Ilk planinizi olusturun
          </button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {plans.map((plan) => (
            <div key={plan.id} className="flex flex-col gap-3 rounded-lg border border-border bg-card p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {plan.platform && <PlatformIcon platform={plan.platform} size="sm" />}
                  <span className="text-xs text-muted-foreground">
                    {plan.platform ? PLATFORM_LABELS[plan.platform] : ""}{" "}
                    {plan.username ? `@${plan.username}` : ""}
                  </span>
                </div>
                <button
                  onClick={() => handleDelete(plan.id)}
                  className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                  aria-label="Plani sil"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <div>
                <h3 className="font-semibold text-card-foreground">{plan.title}</h3>
                {plan.description && (
                  <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{plan.description}</p>
                )}
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                    {CONTENT_TYPE_LABELS[plan.content_type]}
                  </span>
                  <StatusBadge status={plan.status} />
                </div>
                <span className="text-xs text-muted-foreground">
                  {new Date(plan.scheduled_at).toLocaleDateString("tr-TR")}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      <NewPlanModal open={showModal} onClose={() => setShowModal(false)} onCreated={fetchData} accounts={accounts} />
    </div>
  )
}
