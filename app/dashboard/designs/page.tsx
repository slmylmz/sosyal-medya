"use client"

import { useState, useEffect, useCallback } from "react"
import { DESIGN_STATUS_LABELS, DESIGN_STATUS_COLORS } from "@/lib/types"
import type { Design } from "@/lib/types"
import { Loader2, ExternalLink, CheckCircle, AlertTriangle, X, PenTool, Calendar } from "lucide-react"
import { toast } from "sonner"

function DesignDetailModal({
    design,
    onClose,
    onUpdate,
}: {
    design: Design | null
    onClose: () => void
    onUpdate: () => void
}) {
    const [loading, setLoading] = useState(false)
    const [showReviseInput, setShowReviseInput] = useState(false)
    const [revisionNote, setRevisionNote] = useState("")

    if (!design) return null

    const handleStatusUpdate = async (status: "approved" | "revision_requested") => {
        if (status === "revision_requested" && !revisionNote.trim()) {
            toast.error("Lütfen revize notunuzu giriniz")
            return
        }

        setLoading(true)
        try {
            const res = await fetch("/api/designs", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    id: design.id,
                    status,
                    user_notes: status === "revision_requested" ? revisionNote : undefined,
                }),
            })

            if (!res.ok) {
                toast.error("İşlem başarısız")
                return
            }

            toast.success(status === "approved" ? "Tasarım onaylandı" : "Revize talebi iletildi")
            onUpdate()
            onClose()
            setShowReviseInput(false)
            setRevisionNote("")
        } catch {
            toast.error("Bir hata oluştu")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="w-full max-w-4xl rounded-xl bg-card shadow-2xl overflow-hidden flex flex-col md:flex-row max-h-[90vh]">
                {/* Image Section */}
                <div className="relative flex-1 bg-black/50 flex items-center justify-center overflow-hidden min-h-[300px]">
                    <img
                        src={design.image_url}
                        alt={design.title}
                        className="max-h-full max-w-full object-contain"
                    />
                    <a
                        href={design.image_url}
                        target="_blank"
                        rel="noreferrer"
                        className="absolute top-4 right-4 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full transition-colors"
                        title="Orijinal Boyutta Aç"
                    >
                        <ExternalLink className="h-4 w-4" />
                    </a>
                </div>

                {/* Info Section */}
                <div className="w-full md:w-[350px] flex flex-col border-l border-border bg-card">
                    <div className="p-5 border-b border-border flex items-start justify-between">
                        <div>
                            <h2 className="font-bold text-lg text-foreground">{design.title}</h2>
                            <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                                <Calendar className="h-3 w-3" />
                                {new Date(design.created_at).toLocaleDateString("tr-TR")}
                            </div>
                        </div>
                        <button
                            onClick={onClose}
                            className="rounded-full p-1 hover:bg-muted transition-colors -mr-2 -mt-2"
                        >
                            <X className="h-5 w-5 text-muted-foreground" />
                        </button>
                    </div>

                    <div className="flex-1 overflow-y-auto p-5 space-y-6">
                        <div>
                            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Durum</h3>
                            <span className={`inline-flex items-center rounded-md px-2.5 py-1 text-sm font-medium ring-1 ring-inset ring-current ${DESIGN_STATUS_COLORS[design.status]}`}>
                                {DESIGN_STATUS_LABELS[design.status]}
                            </span>
                        </div>

                        {design.description && (
                            <div>
                                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Açıklama</h3>
                                <p className="text-sm text-foreground">{design.description}</p>
                            </div>
                        )}

                        {design.admin_notes && (
                            <div className="bg-blue-500/5 p-3 rounded-lg border border-blue-500/10">
                                <h3 className="text-xs font-semibold text-blue-500 uppercase tracking-wider mb-1">Admin Notu</h3>
                                <p className="text-sm text-foreground/80 italic">{design.admin_notes}</p>
                            </div>
                        )}

                        {(design.status === "revision_requested" || design.user_notes) && (
                            <div className="bg-orange-500/5 p-3 rounded-lg border border-orange-500/10">
                                <h3 className="text-xs font-semibold text-orange-500 uppercase tracking-wider mb-1">Sizin Notunuz</h3>
                                <p className="text-sm text-foreground/80 italic">{design.user_notes}</p>
                            </div>
                        )}
                    </div>

                    <div className="p-5 border-t border-border bg-muted/10">
                        {design.status === "approved" ? (
                            <div className="text-center p-3 bg-green-500/10 rounded-lg text-green-600 font-medium flex items-center justify-center gap-2">
                                <CheckCircle className="h-5 w-5" />
                                Bu tasarımı onayladınız
                            </div>
                        ) : design.status === "pending" || design.status === "revision_requested" ? (
                            <>
                                {!showReviseInput ? (
                                    <div className="grid grid-cols-2 gap-3">
                                        <button
                                            onClick={() => handleStatusUpdate("approved")}
                                            disabled={loading}
                                            className="flex items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-green-700 disabled:opacity-50"
                                        >
                                            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle className="h-4 w-4" />}
                                            Onayla
                                        </button>
                                        <button
                                            onClick={() => setShowReviseInput(true)}
                                            disabled={loading}
                                            className="flex items-center justify-center gap-2 rounded-lg bg-orange-500 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-orange-600 disabled:opacity-50"
                                        >
                                            <PenTool className="h-4 w-4" />
                                            Revize İste
                                        </button>
                                    </div>
                                ) : (
                                    <div className="flex flex-col gap-3">
                                        <textarea
                                            value={revisionNote}
                                            onChange={(e) => setRevisionNote(e.target.value)}
                                            placeholder="Değişiklik talebinizi buraya yazın..."
                                            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:border-border focus:outline-none focus:ring-1 focus:ring-primary min-h-[80px]"
                                            autoFocus
                                        />
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => setShowReviseInput(false)}
                                                className="flex-1 rounded-lg border border-border bg-transparent px-3 py-2 text-sm font-medium text-foreground hover:bg-muted"
                                            >
                                                İptal
                                            </button>
                                            <button
                                                onClick={() => handleStatusUpdate("revision_requested")}
                                                disabled={loading}
                                                className="flex-1 rounded-lg bg-orange-500 px-3 py-2 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
                                            >
                                                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Gönder"}
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </>
                        ) : null}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default function UserDesignsPage() {
    const [designs, setDesigns] = useState<Design[]>([])
    const [loading, setLoading] = useState(true)
    const [selectedDesign, setSelectedDesign] = useState<Design | null>(null)

    const fetchDesigns = useCallback(async () => {
        try {
            const res = await fetch("/api/designs")
            const data = await res.json()
            setDesigns(data.designs || [])
        } catch {
            toast.error("Tasarımlar yüklenemedi")
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        fetchDesigns()
    }, [fetchDesigns])

    return (
        <div className="flex flex-col gap-6">
            <div>
                <h1 className="text-2xl font-bold text-foreground">Tasarım Onayları</h1>
                <p className="mt-1 text-sm text-muted-foreground">Sizin için hazırlanan tasarımları buradan inceleyip onaylayabilirsiniz.</p>
            </div>

            {loading ? (
                <div className="flex items-center justify-center py-20">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>
            ) : designs.length === 0 ? (
                <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border py-16 text-center">
                    <PenTool className="h-10 w-10 text-muted-foreground/40" />
                    <p className="text-muted-foreground">Henüz bir tasarım yüklenmemiş.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {designs.map((design) => (
                        <div
                            key={design.id}
                            className="group relative rounded-xl border border-border bg-card overflow-hidden shadow-sm hover:shadow-md transition-all cursor-pointer"
                            onClick={() => setSelectedDesign(design)}
                        >
                            {/* Status Badge */}
                            <div className="absolute top-3 left-3 z-10">
                                <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold backdrop-blur-md shadow-sm ${DESIGN_STATUS_COLORS[design.status]}`}>
                                    {DESIGN_STATUS_LABELS[design.status]}
                                </span>
                            </div>

                            {/* Image Aspect Ratio Container */}
                            <div className="aspect-square w-full bg-muted relative overflow-hidden">
                                <img
                                    src={design.image_url}
                                    alt={design.title}
                                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                />
                                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                                    <span className="bg-white/90 text-black text-xs font-bold px-3 py-1.5 rounded-full shadow-lg transform translate-y-2 group-hover:translate-y-0 transition-transform">
                                        İncele
                                    </span>
                                </div>
                            </div>

                            {/* Content */}
                            <div className="p-4">
                                <h3 className="font-semibold text-foreground truncate">{design.title}</h3>
                                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                                    {design.description || "Açıklama yok"}
                                </p>
                                <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                                    <span>{new Date(design.created_at).toLocaleDateString("tr-TR")}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <DesignDetailModal
                design={selectedDesign}
                onClose={() => setSelectedDesign(null)}
                onUpdate={fetchDesigns}
            />
        </div>
    )
}
