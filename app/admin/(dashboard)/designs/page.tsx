"use client"

import { useState, useEffect, useCallback } from "react"
import { DESIGN_STATUS_LABELS, DESIGN_STATUS_COLORS } from "@/lib/types"
import type { Design } from "@/lib/types"
import { Loader2, Plus, Search, X, User, ExternalLink, Filter, Edit } from "lucide-react"
import { toast } from "sonner"

interface User {
    id: number
    name: string
    email: string
}

function UploadDesignModal({
    open,
    onClose,
    onAdded,
}: {
    open: boolean
    onClose: () => void
    onAdded: () => void
}) {
    const [step, setStep] = useState<"user" | "details">("user")
    const [users, setUsers] = useState<User[]>([])
    const [selectedUser, setSelectedUser] = useState<User | null>(null)
    const [loadingUsers, setLoadingUsers] = useState(false)
    const [searchUser, setSearchUser] = useState("")

    const [title, setTitle] = useState("")
    const [description, setDescription] = useState("")
    const [imageUrl, setImageUrl] = useState("")
    const [loading, setLoading] = useState(false)

    // Fetch users when modal opens
    useEffect(() => {
        if (open) {
            setStep("user")
            setSelectedUser(null)
            setSearchUser("")
            setTitle("")
            setDescription("")
            setImageUrl("")
            fetchUsers()
        }
    }, [open])

    async function fetchUsers() {
        setLoadingUsers(true)
        try {
            const res = await fetch("/api/admin/users")
            const data = await res.json()
            setUsers(data.users || [])
        } catch {
            toast.error("Kullanıcılar yüklenemedi")
        } finally {
            setLoadingUsers(false)
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!selectedUser) return

        setLoading(true)
        try {
            const res = await fetch("/api/designs", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    user_id: selectedUser.id,
                    title,
                    description,
                    image_url: imageUrl,
                }),
            })

            if (!res.ok) {
                const errorData = await res.json()
                toast.error(errorData.error || "Tasarım eklenemedi")
                return
            }

            toast.success("Tasarım başarıyla yüklendi")
            onAdded()
            onClose()
        } catch {
            toast.error("Bir hata oluştu")
        } finally {
            setLoading(false)
        }
    }

    const filteredUsers = users.filter(
        (u) =>
            u.name.toLowerCase().includes(searchUser.toLowerCase()) ||
            u.email.toLowerCase().includes(searchUser.toLowerCase())
    )

    if (!open) return null

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
            <div className="w-full max-w-md rounded-xl border border-border bg-card shadow-lg overflow-hidden flex flex-col max-h-[90vh]">
                <div className="flex items-center justify-between border-b border-border p-4 bg-muted/30 shrink-0">
                    <div>
                        <h2 className="text-lg font-semibold text-card-foreground">
                            {step === "user" ? "Müşteri Seç" : "Tasarım Detayları"}
                        </h2>
                        <p className="text-xs text-muted-foreground">
                            {step === "user"
                                ? "Tasarımın ait olduğu müşteriyi seçin"
                                : `${selectedUser?.name} için tasarım yükleyin`}
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        className="rounded-full p-1 hover:bg-muted transition-colors"
                    >
                        <X className="h-4 w-4 text-muted-foreground" />
                    </button>
                </div>

                {step === "user" ? (
                    <div className="flex flex-col flex-1 overflow-hidden">
                        <div className="p-4 border-b border-border">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                <input
                                    value={searchUser}
                                    onChange={(e) => setSearchUser(e.target.value)}
                                    placeholder="İsim veya e-posta ara..."
                                    className="w-full rounded-md border border-input bg-background py-2 pl-9 pr-4 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                                    autoFocus
                                />
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto p-2">
                            {loadingUsers ? (
                                <div className="flex justify-center p-8">
                                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                                </div>
                            ) : filteredUsers.length === 0 ? (
                                <div className="text-center p-8 text-muted-foreground text-sm">
                                    Kullanıcı bulunamadı
                                </div>
                            ) : (
                                <div className="flex flex-col gap-1">
                                    {filteredUsers.map((user) => (
                                        <button
                                            key={user.id}
                                            onClick={() => {
                                                setSelectedUser(user)
                                                setStep("details")
                                            }}
                                            className="flex items-center gap-3 rounded-lg p-3 text-left transition-colors hover:bg-muted"
                                        >
                                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                                                <User className="h-5 w-5" />
                                            </div>
                                            <div>
                                                <p className="font-medium text-foreground">{user.name}</p>
                                                <p className="text-xs text-muted-foreground">{user.email}</p>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-y-auto p-4 gap-4">
                        <div className="bg-muted/20 p-3 rounded-md flex items-center gap-2 border border-border">
                            <button
                                type="button"
                                onClick={() => setStep("user")}
                                className="text-xs text-primary hover:underline hover:text-primary/80 font-medium"
                            >
                                ← Değiştir
                            </button>
                            <span className="text-xs text-muted-foreground">|</span>
                            <span className="text-xs font-semibold text-foreground flex items-center gap-1">
                                <User className="h-3 w-3" /> {selectedUser?.name}
                            </span>
                        </div>

                        <div className="space-y-1">
                            <label className="text-sm font-medium">Tasarım Başlığı</label>
                            <input
                                required
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                                placeholder="Örn: Şubat Kampanyası Postu"
                            />
                        </div>

                        <div className="space-y-1">
                            <label className="text-sm font-medium">Görsel URL</label>
                            <input
                                required
                                value={imageUrl}
                                onChange={(e) => setImageUrl(e.target.value)}
                                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                                placeholder="https://example.com/image.jpg"
                            />
                            <p className="text-[10px] text-muted-foreground">Demo için harici bir resim linki yapıştırın.</p>
                        </div>

                        <div className="space-y-1">
                            <label className="text-sm font-medium">Açıklama (Opsiyonel)</label>
                            <textarea
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary min-h-[80px]"
                                placeholder="Tasarım hakkında notlar..."
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="mt-2 flex w-full items-center justify-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
                        >
                            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                            Yükle ve Gönder
                        </button>
                    </form>
                )}
            </div>
        </div>
    )
}

function UpdateDesignModal({
    design,
    open,
    onClose,
    onUpdated,
}: {
    design: Design | null
    open: boolean
    onClose: () => void
    onUpdated: () => void
}) {
    const [title, setTitle] = useState("")
    const [description, setDescription] = useState("")
    const [imageUrl, setImageUrl] = useState("")
    const [status, setStatus] = useState<Design["status"]>("pending")
    const [adminNotes, setAdminNotes] = useState("")
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        if (design && open) {
            setTitle(design.title)
            setDescription(design.description || "")
            setImageUrl(design.image_url)
            setStatus(design.status)
            setAdminNotes(design.admin_notes || "")
        }
    }, [design, open])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!design) return

        setLoading(true)
        try {
            const res = await fetch("/api/designs", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    id: design.id,
                    title,
                    description,
                    image_url: imageUrl,
                    status,
                    admin_notes: adminNotes,
                }),
            })

            if (!res.ok) {
                toast.error("Güncellenemedi")
                return
            }

            toast.success("Tasarım güncellendi")
            onUpdated()
            onClose()
        } catch {
            toast.error("Bir hata oluştu")
        } finally {
            setLoading(false)
        }
    }

    if (!open || !design) return null

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
            <div className="w-full max-w-md rounded-xl border border-border bg-card shadow-lg overflow-hidden flex flex-col max-h-[90vh]">
                <div className="flex items-center justify-between border-b border-border p-4 bg-muted/30 shrink-0">
                    <h2 className="text-lg font-semibold text-card-foreground">Tasarımı Düzenle</h2>
                    <button onClick={onClose} className="rounded-full p-1 hover:bg-muted transition-colors">
                        <X className="h-4 w-4 text-muted-foreground" />
                    </button>
                </div>
                <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-y-auto p-4 gap-4">
                    <div className="space-y-1">
                        <label className="text-sm font-medium">Durum</label>
                        <select
                            value={status}
                            onChange={(e) => setStatus(e.target.value as any)}
                            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                        >
                            <option value="pending">Beklemede</option>
                            <option value="approved">Onaylandı</option>
                            <option value="revision_requested">Revize İstendi</option>
                            <option value="rejected">Reddedildi</option>
                        </select>
                    </div>

                    <div className="space-y-1">
                        <label className="text-sm font-medium">Başlık</label>
                        <input
                            required
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                        />
                    </div>

                    <div className="space-y-1">
                        <label className="text-sm font-medium">Görsel URL (Revize için değiştirin)</label>
                        <input
                            required
                            value={imageUrl}
                            onChange={(e) => setImageUrl(e.target.value)}
                            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                        />
                    </div>

                    <div className="space-y-1">
                        <label className="text-sm font-medium">Açıklama</label>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary min-h-[60px]"
                        />
                    </div>

                    <div className="space-y-1">
                        <label className="text-sm font-medium">Admin Notu (Müşteri görür)</label>
                        <textarea
                            value={adminNotes}
                            onChange={(e) => setAdminNotes(e.target.value)}
                            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary min-h-[60px]"
                            placeholder="Revize ile ilgili notlar..."
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="mt-2 flex w-full items-center justify-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
                    >
                        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                        Güncelle
                    </button>
                </form>
            </div>
        </div>
    )
}

export default function AdminDesignsPage() {
    const [designs, setDesigns] = useState<Design[]>([])
    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState("")
    const [showModal, setShowModal] = useState(false)
    const [selectedDesign, setSelectedDesign] = useState<Design | null>(null)
    const [showUpdateModal, setShowUpdateModal] = useState(false)

    // Basic status filter
    const [statusFilter, setStatusFilter] = useState<string>("all")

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

    const filteredDesigns = designs.filter((d) => {
        const matchesSearch =
            d.title.toLowerCase().includes(search.toLowerCase()) ||
            (d.user_name || "").toLowerCase().includes(search.toLowerCase())

        const matchesStatus = statusFilter === "all" || d.status === statusFilter

        return matchesSearch && matchesStatus
    })

    return (
        <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-foreground">Tasarım Onay Sistemi</h1>
                    <p className="mt-1 text-sm text-muted-foreground">Müşteriler için paylaşılan tasarımlar ve durumları</p>
                </div>
                <button
                    onClick={() => setShowModal(true)}
                    className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                >
                    <Plus className="h-4 w-4" />
                    Tasarım Yükle
                </button>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Tasarım veya müşteri ara..."
                        className="w-full rounded-lg border border-input bg-card py-2.5 pl-10 pr-4 text-sm focus:border-ring focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                </div>
                <div className="relative w-full sm:w-[200px]">
                    <Filter className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="w-full appearance-none rounded-lg border border-input bg-card py-2.5 pl-10 pr-8 text-sm focus:border-ring focus:outline-none focus:ring-1 focus:ring-primary"
                    >
                        <option value="all">Tüm Durumlar</option>
                        <option value="pending">Beklemede</option>
                        <option value="revision_requested">Revize İstendi</option>
                        <option value="approved">Onaylandı</option>
                        <option value="rejected">Reddedildi</option>
                    </select>
                </div>
            </div>

            {loading ? (
                <div className="flex items-center justify-center py-20">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>
            ) : filteredDesigns.length === 0 ? (
                <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border py-16 text-center">
                    <p className="text-muted-foreground">Kayıtlı tasarım bulunamadı</p>
                </div>
            ) : (
                <div className="rounded-lg border border-border bg-card overflow-hidden">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-border bg-muted/40">
                                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Tasarım</th>
                                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Müşteri</th>
                                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Durum</th>
                                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Tarih</th>
                                <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">İşlem</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {filteredDesigns.map((design) => (
                                <tr key={design.id} className="transition-colors hover:bg-muted/50">
                                    <td className="px-5 py-3">
                                        <div className="flex items-center gap-3">
                                            <div className="h-12 w-12 rounded-md bg-muted overflow-hidden shrink-0 border border-border">
                                                <img src={design.image_url} alt="" className="h-full w-full object-cover" />
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-sm font-medium text-foreground truncate max-w-[200px]">{design.title}</p>
                                                {design.description && (
                                                    <p className="text-xs text-muted-foreground truncate max-w-[200px]">{design.description}</p>
                                                )}
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-5 py-3">
                                        <span className="text-sm text-card-foreground">{design.user_name}</span>
                                    </td>
                                    <td className="px-5 py-3">
                                        <span className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset ring-current ${DESIGN_STATUS_COLORS[design.status]}`}>
                                            {DESIGN_STATUS_LABELS[design.status]}
                                        </span>
                                        {design.user_notes && (
                                            <div className="mt-1 text-xs text-orange-600 max-w-[200px] truncate">
                                                Not: {design.user_notes}
                                            </div>
                                        )}
                                    </td>
                                    <td className="px-5 py-3 text-sm text-muted-foreground">
                                        {new Date(design.created_at).toLocaleDateString("tr-TR")}
                                    </td>
                                    <td className="px-5 py-3 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <a
                                                href={design.image_url}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
                                            >
                                                <ExternalLink className="h-4 w-4" />
                                            </a>
                                            <button
                                                onClick={() => {
                                                    setSelectedDesign(design)
                                                    setShowUpdateModal(true)
                                                }}
                                                className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground"
                                                title="Düzenle / Revize Yükle"
                                            >
                                                <Edit className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <UploadDesignModal
                open={showModal}
                onClose={() => setShowModal(false)}
                onAdded={fetchDesigns}
            />

            <UpdateDesignModal
                design={selectedDesign}
                open={showUpdateModal}
                onClose={() => setShowUpdateModal(false)}
                onUpdated={fetchDesigns}
            />
        </div>
    )
}
