"use client"

import { useState, useEffect, useCallback } from "react"
import {
  REQUEST_TYPE_LABELS,
  REQUEST_STATUS_LABELS,
  PLATFORM_LABELS,
} from "@/lib/types"
import type { RequestType, RequestStatus, Platform, ServiceRequest } from "@/lib/types"
import { Loader2, FileText, X, Search, Trash2 } from "lucide-react"
import { toast } from "sonner"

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

function ManageRequestModal({
  request,
  onClose,
  onSaved,
}: {
  request: ServiceRequest | null
  onClose: () => void
  onSaved: () => void
}) {
  const [status, setStatus] = useState<RequestStatus>("pending")
  const [adminNotes, setAdminNotes] = useState("")
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (request) {
      setStatus(request.status)
      setAdminNotes(request.admin_notes || "")
    }
  }, [request])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!request) return
    setLoading(true)
    try {
      const res = await fetch("/api/requests", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: request.id, status, admin_notes: adminNotes }),
      })
      if (!res.ok) {
        toast.error("Guncelleme basarisiz")
        return
      }
      toast.success("Talep guncellendi")
      onSaved()
      onClose()
    } catch {
      toast.error("Bir hata olustu")
    } finally {
      setLoading(false)
    }
  }

  if (!request) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-lg border border-border bg-card p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-card-foreground">Talep Yonetimi</h2>
          <button onClick={onClose} className="rounded-md p-1 text-muted-foreground hover:text-foreground">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mb-4 rounded-md bg-muted p-4">
          <p className="text-sm font-medium text-card-foreground">{request.title}</p>
          <p className="mt-1 text-sm text-muted-foreground">{request.description}</p>
          <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
            <span>Musteri: {request.user_name}</span>
            <span>Tur: {REQUEST_TYPE_LABELS[request.type]}</span>
            {request.platform && <span>Platform: {PLATFORM_LABELS[request.platform]}</span>}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-card-foreground">Durum</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as RequestStatus)}
              className="rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
            >
              <option value="pending">Beklemede</option>
              <option value="in_progress">Devam Ediyor</option>
              <option value="completed">Tamamlandi</option>
              <option value="rejected">Reddedildi</option>
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-card-foreground">Admin Notu</label>
            <textarea
              rows={3}
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              className="rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
              placeholder="Talebe not ekleyin..."
            />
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

export default function AdminRequestsPage() {
  const [requests, setRequests] = useState<ServiceRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedRequest, setSelectedRequest] = useState<ServiceRequest | null>(null)
  const [search, setSearch] = useState("")
  const [filterStatus, setFilterStatus] = useState<RequestStatus | "all">("all")

  const fetchRequests = useCallback(async () => {
    try {
      const res = await fetch("/api/requests")
      const data = await res.json()
      setRequests(data.requests || [])
    } catch {
      toast.error("Talepler yuklenemedi")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchRequests()
  }, [fetchRequests])

  const filteredRequests = requests.filter((r) => {
    const matchSearch =
      r.title.toLowerCase().includes(search.toLowerCase()) ||
      (r.user_name || "").toLowerCase().includes(search.toLowerCase())
    const matchStatus = filterStatus === "all" || r.status === filterStatus
    return matchSearch && matchStatus
  })

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Talep Yonetimi</h1>
        <p className="mt-1 text-sm text-muted-foreground">Tum musteri taleplerini yonetin</p>
      </div>

      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Talep veya musteri ara..."
            className="w-full rounded-lg border border-input bg-card py-2.5 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
          />
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value as RequestStatus | "all")}
          className="rounded-lg border border-input bg-card px-3 py-2.5 text-sm text-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
        >
          <option value="all">Tum Durumlar</option>
          <option value="pending">Beklemede</option>
          <option value="in_progress">Devam Ediyor</option>
          <option value="completed">Tamamlandi</option>
          <option value="rejected">Reddedildi</option>
        </select>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      ) : filteredRequests.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border py-16 text-center">
          <FileText className="h-10 w-10 text-muted-foreground/40" />
          <p className="text-muted-foreground">Talep bulunamadi</p>
        </div>
      ) : (
        <div className="rounded-lg border border-border bg-card">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Baslik</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Musteri</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Tur</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Platform</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Durum</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Tarih</th>
                  <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">Islemler</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredRequests.map((req) => (
                  <tr
                    key={req.id}
                    className="cursor-pointer transition-colors hover:bg-muted/50"
                  >
                    <td className="px-5 py-3" onClick={() => setSelectedRequest(req)}>
                      <span className="text-sm font-medium text-card-foreground">{req.title}</span>
                    </td>
                    <td className="px-5 py-3" onClick={() => setSelectedRequest(req)}>
                      <div className="flex flex-col">
                        <span className="text-sm text-card-foreground">{req.user_name}</span>
                        <span className="text-xs text-muted-foreground">{req.user_email}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-sm text-card-foreground" onClick={() => setSelectedRequest(req)}>
                      {REQUEST_TYPE_LABELS[req.type]}
                    </td>
                    <td className="px-5 py-3 text-sm text-card-foreground" onClick={() => setSelectedRequest(req)}>
                      {req.platform ? PLATFORM_LABELS[req.platform] : "-"}
                    </td>
                    <td className="px-5 py-3" onClick={() => setSelectedRequest(req)}>
                      <StatusBadge status={req.status} />
                    </td>
                    <td className="px-5 py-3 text-sm text-muted-foreground" onClick={() => setSelectedRequest(req)}>
                      {new Date(req.created_at).toLocaleDateString("tr-TR")}
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end">
                        <button
                          onClick={async (e) => {
                            e.stopPropagation()
                            if (!confirm("Bu talebi silmek istediginize emin misiniz?")) return
                            try {
                              await fetch(`/api/requests?id=${req.id}`, { method: "DELETE" })
                              toast.success("Talep silindi")
                              fetchRequests()
                            } catch {
                              toast.error("Silinemedi")
                            }
                          }}
                          className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                          aria-label="Talebi sil"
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

      <ManageRequestModal
        request={selectedRequest}
        onClose={() => setSelectedRequest(null)}
        onSaved={fetchRequests}
      />
    </div>
  )
}
