"use client"

import { useState, useEffect, useCallback } from "react"
import { Calendar, Clock, CheckCircle, XCircle, Loader2 } from "lucide-react"
import { toast } from "sonner"

interface Meeting {
    id: number
    title: string
    description: string
    meeting_date: string
    duration: number
    status: string
    admin_notes: string
    user_name: string
    company_name: string
    created_at: string
}

const STATUS_LABELS: Record<string, string> = { pending: "Bekliyor", approved: "Onaylandı", rejected: "Reddedildi", completed: "Tamamlandı" }
const STATUS_COLORS: Record<string, string> = { pending: "bg-yellow-100 text-yellow-800", approved: "bg-green-100 text-green-800", rejected: "bg-red-100 text-red-800", completed: "bg-blue-100 text-blue-800" }

export default function AdminMeetingsPage() {
    const [meetings, setMeetings] = useState<Meeting[]>([])
    const [loading, setLoading] = useState(true)
    const [actionLoading, setActionLoading] = useState<number | null>(null)
    const [noteInput, setNoteInput] = useState<Record<number, string>>({})

    const fetchMeetings = useCallback(async () => {
        try {
            const res = await fetch("/api/meetings")
            const data = await res.json()
            setMeetings(data.meetings || [])
        } catch { toast.error("Toplantılar yüklenemedi") } finally { setLoading(false) }
    }, [])

    useEffect(() => { fetchMeetings() }, [fetchMeetings])

    const handleAction = async (id: number, status: string) => {
        setActionLoading(id)
        try {
            const res = await fetch("/api/meetings", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id, status, admin_notes: noteInput[id] || "" }),
            })
            if (res.ok) {
                toast.success(status === "approved" ? "Toplantı onaylandı" : "Toplantı reddedildi")
                fetchMeetings()
            }
        } catch { toast.error("Hata oluştu") } finally { setActionLoading(null) }
    }

    const pending = meetings.filter(m => m.status === "pending")
    const others = meetings.filter(m => m.status !== "pending")

    return (
        <div className="flex flex-col gap-6">
            <div>
                <h1 className="text-2xl font-bold text-foreground">Toplantı Talepleri</h1>
                <p className="text-sm text-muted-foreground">Müşteri toplantı taleplerini yönetin</p>
            </div>

            {loading ? (
                <div className="flex justify-center py-20"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
            ) : (
                <>
                    {/* Pending */}
                    {pending.length > 0 && (
                        <div>
                            <h2 className="text-lg font-semibold mb-3 text-foreground">Onay Bekleyenler ({pending.length})</h2>
                            <div className="space-y-3">
                                {pending.map(m => (
                                    <div key={m.id} className="rounded-xl border-2 border-yellow-200 bg-card p-5 space-y-3">
                                        <div className="flex items-start justify-between">
                                            <div>
                                                <h3 className="font-semibold text-card-foreground">{m.title}</h3>
                                                <p className="text-xs text-muted-foreground">{m.user_name} {m.company_name ? `(${m.company_name})` : ""}</p>
                                            </div>
                                            <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${STATUS_COLORS.pending}`}>{STATUS_LABELS.pending}</span>
                                        </div>
                                        {m.description && <p className="text-sm text-muted-foreground">{m.description}</p>}
                                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                            <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" />{new Date(m.meeting_date).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" })}</span>
                                            <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{new Date(m.meeting_date).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })} ({m.duration} dk)</span>
                                        </div>
                                        <input value={noteInput[m.id] || ""} onChange={e => setNoteInput({ ...noteInput, [m.id]: e.target.value })} placeholder="Admin notu (opsiyonel)..." className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:border-primary" />
                                        <div className="flex items-center gap-2">
                                            <button disabled={actionLoading === m.id} onClick={() => handleAction(m.id, "approved")} className="flex items-center gap-1.5 rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50">
                                                <CheckCircle className="h-4 w-4" /> Onayla
                                            </button>
                                            <button disabled={actionLoading === m.id} onClick={() => handleAction(m.id, "rejected")} className="flex items-center gap-1.5 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50">
                                                <XCircle className="h-4 w-4" /> Reddet
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Other Meetings */}
                    <div>
                        <h2 className="text-lg font-semibold mb-3 text-foreground">Tüm Toplantılar</h2>
                        {others.length === 0 && pending.length === 0 ? (
                            <div className="flex flex-col items-center py-16 border border-dashed border-border rounded-lg">
                                <Calendar className="h-10 w-10 text-muted-foreground/40 mb-2" />
                                <p className="text-muted-foreground">Henüz toplantı talebi yok</p>
                            </div>
                        ) : (
                            <div className="space-y-2">
                                {others.map(m => (
                                    <div key={m.id} className="flex items-center justify-between rounded-lg border border-border bg-card p-4">
                                        <div className="flex items-center gap-3">
                                            <div>
                                                <p className="font-medium text-sm text-card-foreground">{m.title}</p>
                                                <p className="text-xs text-muted-foreground">{m.user_name} · {new Date(m.meeting_date).toLocaleDateString("tr-TR")} {new Date(m.meeting_date).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })}</p>
                                            </div>
                                        </div>
                                        <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${STATUS_COLORS[m.status]}`}>{STATUS_LABELS[m.status]}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </>
            )}
        </div>
    )
}
