"use client"

import { useState, useEffect } from "react"
import { X, Loader2 } from "lucide-react"
import { toast } from "sonner"
import {
    REQUEST_TYPE_LABELS,
    PLATFORM_LABELS,
} from "@/lib/types"
import type { RequestType, Platform } from "@/lib/types"

const REQUEST_TYPES: RequestType[] = [
    "shoot",
    "post",
    "story",
    "reel",
    "general_support",
]

const PLATFORMS: Platform[] = ["instagram", "twitter", "facebook", "youtube", "tiktok", "linkedin"]

interface NewRequestModalProps {
    open: boolean
    onClose: () => void
    onCreated: () => void
    initialData?: {
        type?: RequestType
        title?: string
        description?: string
        platform?: Platform | ""
    }
}

export function NewRequestModal({
    open,
    onClose,
    onCreated,
    initialData,
}: NewRequestModalProps) {
    const [type, setType] = useState<RequestType>(initialData?.type || "shoot")
    const [title, setTitle] = useState(initialData?.title || "")
    const [description, setDescription] = useState(initialData?.description || "")
    const [platform, setPlatform] = useState<Platform | "">(initialData?.platform || "")
    const [loading, setLoading] = useState(false)

    // Update state when initialData changes (e.g. modal opens with new data)
    useEffect(() => {
        if (open) {
            if (initialData?.type) setType(initialData.type)
            if (initialData?.title) setTitle(initialData.title)
            if (initialData?.description) setDescription(initialData.description)
            if (initialData?.platform) setPlatform(initialData.platform)
        }
    }, [open, initialData])

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        setLoading(true)
        try {
            const res = await fetch("/api/requests", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ type, title, description, platform: platform || null }),
            })
            if (!res.ok) {
                const data = await res.json()
                toast.error(data.error || "Talep olusturulamadi")
                return
            }
            toast.success("Talep olusturuldu")
            onCreated()
            onClose()
            if (!initialData) {
                setTitle("")
                setDescription("")
                setPlatform("")
            }
        } catch {
            toast.error("Bir hata olustu")
        } finally {
            setLoading(false)
        }
    }

    if (!open) return null

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
            <div className="w-full max-w-lg rounded-lg border border-border bg-card p-6 shadow-lg">
                <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-card-foreground">Yeni Talep Olustur</h2>
                    <button onClick={onClose} className="rounded-md p-1 text-muted-foreground hover:text-foreground">
                        <X className="h-4 w-4" />
                    </button>
                </div>
                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-card-foreground">Talep Turu</label>
                        <select
                            value={type}
                            onChange={(e) => setType(e.target.value as RequestType)}
                            className="rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
                        >
                            {REQUEST_TYPES.map((t) => (
                                <option key={t} value={t}>{REQUEST_TYPE_LABELS[t]}</option>
                            ))}
                        </select>
                    </div>
                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-card-foreground">Platform (opsiyonel)</label>
                        <select
                            value={platform}
                            onChange={(e) => setPlatform(e.target.value as Platform | "")}
                            className="rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
                        >
                            <option value="">Secilmedi</option>
                            {PLATFORMS.map((p) => (
                                <option key={p} value={p}>{PLATFORM_LABELS[p]}</option>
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
                            placeholder="Talep basligi"
                        />
                    </div>
                    <div className="flex flex-col gap-1.5">
                        <label className="text-sm font-medium text-card-foreground">Aciklama</label>
                        <textarea
                            required
                            rows={4}
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
                            placeholder="Talebinizi detayli aciklayin..."
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={loading}
                        className="flex items-center justify-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
                    >
                        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                        Talep Gonder
                    </button>
                </form>
            </div>
        </div>
    )
}
