"use client"

import { useState, useEffect, useCallback } from "react"
import { Calendar, Clock, Plus, X, Loader2, CheckCircle, XCircle, AlertCircle } from "lucide-react"
import { toast } from "sonner"

interface Meeting {
    id: number
    title: string
    description: string
    meeting_date: string
    duration: number
    status: string
    admin_notes: string
    created_at: string
}

const STATUS_LABELS: Record<string, string> = {
    pending: "Onay Bekliyor",
    approved: "Onaylandı",
    rejected: "Reddedildi",
    completed: "Tamamlandı",
}

const STATUS_COLORS: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-800",
    approved: "bg-green-100 text-green-800",
    rejected: "bg-red-100 text-red-800",
    completed: "bg-blue-100 text-blue-800",
}

export default function MeetingsPage() {
    const [meetings, setMeetings] = useState<Meeting[]>([])
    const [loading, setLoading] = useState(true)
    const [showModal, setShowModal] = useState(false)
    const [title, setTitle] = useState("")
    const [description, setDescription] = useState("")
    const [meetingDate, setMeetingDate] = useState("")
    const [meetingTime, setMeetingTime] = useState("10:00")
    const [duration, setDuration] = useState(30)
    const [submitting, setSubmitting] = useState(false)

    const fetchMeetings = useCallback(async () => {
        try {
            const res = await fetch("/api/meetings")
            const data = await res.json()
            setMeetings(data.meetings || [])
        } catch {
            toast.error("Toplantılar yüklenemedi")
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => { fetchMeetings() }, [fetchMeetings])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!title || !meetingDate) return
        setSubmitting(true)
        try {
            const dateTime = `${meetingDate}T${meetingTime}:00`
            const res = await fetch("/api/meetings", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ title, description, meeting_date: dateTime, duration }),
            })
            if (res.ok) {
                toast.success("Toplantı talebi gönderildi")
                setShowModal(false)
                setTitle("")
                setDescription("")
                setMeetingDate("")
                fetchMeetings()
            } else {
                toast.error("Hata oluştu")
            }
        } catch {
            toast.error("Hata oluştu")
        } finally {
            setSubmitting(false)
        }
    }

    // Get min date (tomorrow)
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    const minDate = tomorrow.toISOString().split("T")[0]

    return (
        <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-foreground">Toplantılar</h1>
                    <p className="mt-1 text-sm text-muted-foreground">Toplantı talebinde bulunun ve durumlarını takip edin</p>
                </div>
                <button onClick={() => setShowModal(true)} className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
                    <Plus className="h-4 w-4" /> Toplantı Talep Et
                </button>
            </div>

            {loading ? (
                <div className="flex justify-center py-20"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
            ) : meetings.length === 0 ? (
                <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border py-16 text-center">
                    <Calendar className="h-10 w-10 text-muted-foreground/40" />
                    <p className="text-muted-foreground">Henüz toplantı talebi yok</p>
                </div>
            ) : (
                <div className="grid gap-4 md:grid-cols-2">
                    {meetings.map((m) => (
                        <div key={m.id} className="rounded-xl border border-border bg-card p-5 space-y-3">
                            <div className="flex items-start justify-between">
                                <h3 className="font-semibold text-card-foreground">{m.title}</h3>
                                <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${STATUS_COLORS[m.status]}`}>
                                    {STATUS_LABELS[m.status]}
                                </span>
                            </div>
                            {m.description && <p className="text-sm text-muted-foreground">{m.description}</p>}
                            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                <span className="flex items-center gap-1">
                                    <Calendar className="h-3.5 w-3.5" />
                                    {new Date(m.meeting_date).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" })}
                                </span>
                                <span className="flex items-center gap-1">
                                    <Clock className="h-3.5 w-3.5" />
                                    {new Date(m.meeting_date).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })} ({m.duration} dk)
                                </span>
                            </div>
                            {m.admin_notes && (
                                <div className="text-sm bg-muted/50 rounded-lg p-3 border border-border">
                                    <span className="font-medium text-xs text-muted-foreground">Admin Notu:</span>
                                    <p className="mt-1 text-card-foreground">{m.admin_notes}</p>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {/* New Meeting Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
                    <div className="w-full max-w-md rounded-xl border border-border bg-card shadow-lg overflow-hidden">
                        <div className="flex items-center justify-between border-b border-border p-4 bg-muted/30">
                            <h2 className="text-lg font-semibold">Toplantı Talep Et</h2>
                            <button onClick={() => setShowModal(false)} className="rounded-full p-1 hover:bg-muted"><X className="h-4 w-4" /></button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-4 space-y-4">
                            <div>
                                <label className="text-sm font-medium text-muted-foreground">Başlık</label>
                                <input required value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none" placeholder="Toplantı konusu..." />
                            </div>
                            <div>
                                <label className="text-sm font-medium text-muted-foreground">Açıklama</label>
                                <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none resize-none" placeholder="Toplantıda konuşulacak konular..." />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">Tarih</label>
                                    <input required type="date" min={minDate} value={meetingDate} onChange={(e) => setMeetingDate(e.target.value)} className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none" />
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">Saat</label>
                                    <input required type="time" value={meetingTime} onChange={(e) => setMeetingTime(e.target.value)} className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none" />
                                </div>
                            </div>
                            <div>
                                <label className="text-sm font-medium text-muted-foreground">Süre (dk)</label>
                                <select value={duration} onChange={(e) => setDuration(Number(e.target.value))} className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none">
                                    <option value={15}>15 dakika</option>
                                    <option value={30}>30 dakika</option>
                                    <option value={45}>45 dakika</option>
                                    <option value={60}>60 dakika</option>
                                </select>
                            </div>
                            <button type="submit" disabled={submitting} className="w-full rounded-lg bg-primary py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50 flex items-center justify-center gap-2">
                                {submitting ? <><Loader2 className="h-4 w-4 animate-spin" /> Gönderiliyor...</> : "Onaya Gönder"}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
