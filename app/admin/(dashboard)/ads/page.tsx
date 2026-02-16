"use client"

import { useState, useEffect, useCallback } from "react"
import {
    BarChart3,
    Calendar,
    Search,
    RefreshCw,
    TrendingUp,
    DollarSign,
    MousePointer2,
    Eye
} from "lucide-react"
import { toast } from "sonner"
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Legend
} from "recharts"

interface AdSpend {
    id: number
    user_id: number
    user_name: string
    company_name: string
    platform: string
    campaign_name: string
    amount: number
    currency: string
    impressions: number
    clicks: number
    date: string
}

interface User {
    id: number
    name: string
}

export default function AdminAdsPage() {
    const [ads, setAds] = useState<AdSpend[]>([])
    const [users, setUsers] = useState<User[]>([])
    const [loading, setLoading] = useState(true)
    const [syncing, setSyncing] = useState(false)

    // Filters
    const [selectedUser, setSelectedUser] = useState<string>("all")
    const [dateRange, setDateRange] = useState<"7d" | "30d">("7d")

    const fetchUsers = useCallback(async () => {
        try {
            const res = await fetch("/api/admin/users")
            const data = await res.json()
            setUsers(data.users || [])
        } catch {
            console.error("Failed to fetch users")
        }
    }, [])

    const fetchAds = useCallback(async () => {
        setLoading(true)
        try {
            // Calculate date range
            const end = new Date()
            const start = new Date()
            start.setDate(end.getDate() - (dateRange === "7d" ? 7 : 30))

            const params = new URLSearchParams({
                startDate: start.toISOString().split("T")[0],
                endDate: end.toISOString().split("T")[0],
            })

            if (selectedUser !== "all") {
                params.append("userId", selectedUser)
            }

            const res = await fetch(`/api/admin/ads?${params.toString()}`)
            const data = await res.json()
            setAds(data.ads || [])
        } catch {
            toast.error("Veriler yüklenemedi")
        } finally {
            setLoading(false)
        }
    }, [selectedUser, dateRange])

    useEffect(() => {
        fetchUsers()
    }, [fetchUsers])

    useEffect(() => {
        fetchAds()
    }, [fetchAds])

    const handleSync = async () => {
        if (selectedUser === "all") {
            toast.error("Lütfen senkronizasyon için bir müşteri seçin")
            return
        }

        setSyncing(true)
        try {
            const res = await fetch("/api/admin/ads", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ userId: selectedUser }),
            })

            if (res.ok) {
                toast.success("Veriler güncellendi")
                fetchAds()
            } else {
                toast.error("Güncelleme başarısız")
            }
        } catch {
            toast.error("Hata oluştu")
        } finally {
            setSyncing(false)
        }
    }

    // Calculations
    const totalSpend = ads.reduce((sum, ad) => sum + ad.amount, 0)
    const totalImpressions = ads.reduce((sum, ad) => sum + ad.impressions, 0)
    const totalClicks = ads.reduce((sum, ad) => sum + ad.clicks, 0)

    // Chart Data Preparation
    const chartData = ads.reduce((acc: any[], ad) => {
        const date = new Date(ad.date).toLocaleDateString("tr-TR", { month: "short", day: "numeric" })
        const existing = acc.find(item => item.date === date)

        if (existing) {
            existing[ad.platform] = (existing[ad.platform] || 0) + ad.amount
        } else {
            acc.push({
                date,
                [ad.platform]: ad.amount
            })
        }
        return acc
    }, []).reverse() // Simple sort, API sorts descending so reverse for chart

    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-foreground">Reklam Performansı</h1>
                    <p className="text-sm text-muted-foreground">Müşteri reklam harcamaları ve metrikleri</p>
                </div>

                <div className="flex gap-2">
                    <select
                        value={selectedUser}
                        onChange={(e) => setSelectedUser(e.target.value)}
                        className="h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                    >
                        <option value="all">Tüm Müşteriler</option>
                        {users.map(u => (
                            <option key={u.id} value={u.id}>{u.name}</option>
                        ))}
                    </select>

                    <button
                        onClick={handleSync}
                        disabled={syncing || selectedUser === "all"}
                        className="flex items-center gap-2 rounded-md bg-primary px-3 py-1 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90 disabled:opacity-50"
                    >
                        <RefreshCw className={`h-4 w-4 ${syncing ? "animate-spin" : ""}`} />
                        {syncing ? "Çekiliyor..." : "Veri Çek"}
                    </button>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid gap-4 md:grid-cols-3">
                <div className="rounded-xl border bg-card p-6 shadow-sm">
                    <div className="flex items-center gap-2">
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium text-muted-foreground">Toplam Harcama</span>
                    </div>
                    <div className="mt-2 text-2xl font-bold">
                        {new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY" }).format(totalSpend)}
                    </div>
                </div>
                <div className="rounded-xl border bg-card p-6 shadow-sm">
                    <div className="flex items-center gap-2">
                        <Eye className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium text-muted-foreground">Gösterim</span>
                    </div>
                    <div className="mt-2 text-2xl font-bold">
                        {new Intl.NumberFormat("tr-TR").format(totalImpressions)}
                    </div>
                </div>
                <div className="rounded-xl border bg-card p-6 shadow-sm">
                    <div className="flex items-center gap-2">
                        <MousePointer2 className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium text-muted-foreground">Tıklama</span>
                    </div>
                    <div className="mt-2 text-2xl font-bold">
                        {new Intl.NumberFormat("tr-TR").format(totalClicks)}
                    </div>
                </div>
            </div>

            {/* Chart */}
            <div className="rounded-xl border bg-card p-6 shadow-sm">
                <h3 className="mb-4 text-sm font-medium text-muted-foreground">Günlük Harcama Dağılımı (Son {dateRange === "7d" ? "7" : "30"} Gün)</h3>
                <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                            <XAxis dataKey="date" className="text-xs text-muted-foreground" />
                            <YAxis className="text-xs text-muted-foreground" />
                            <Tooltip
                                contentStyle={{ backgroundColor: "white", borderRadius: "8px", border: "1px solid #e2e8f0" }}
                            />
                            <Legend />
                            <Bar dataKey="facebook" stackId="a" fill="#1877F2" radius={[4, 4, 0, 0]} />
                            <Bar dataKey="instagram" stackId="a" fill="#E4405F" radius={[4, 4, 0, 0]} />
                            <Bar dataKey="google" stackId="a" fill="#4285F4" radius={[4, 4, 0, 0]} />
                            <Bar dataKey="linkedin" stackId="a" fill="#0A66C2" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Table */}
            <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50 border-b border-border">
                            <tr>
                                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Tarih</th>
                                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Müşteri</th>
                                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Platform</th>
                                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Kampanya</th>
                                <th className="px-4 py-3 text-right font-medium text-muted-foreground">Harcama</th>
                                <th className="px-4 py-3 text-right font-medium text-muted-foreground">Tıklama</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {ads.map((ad) => (
                                <tr key={ad.id} className="hover:bg-muted/50 transition-colors">
                                    <td className="px-4 py-3 text-muted-foreground">
                                        {new Date(ad.date).toLocaleDateString("tr-TR")}
                                    </td>
                                    <td className="px-4 py-3 font-medium">{ad.user_name}</td>
                                    <td className="px-4 py-3 capitalize">{ad.platform}</td>
                                    <td className="px-4 py-3 text-muted-foreground truncate max-w-[200px]" title={ad.campaign_name}>
                                        {ad.campaign_name}
                                    </td>
                                    <td className="px-4 py-3 text-right font-medium">
                                        {new Intl.NumberFormat("tr-TR", { style: "currency", currency: ad.currency }).format(ad.amount)}
                                    </td>
                                    <td className="px-4 py-3 text-right text-muted-foreground">
                                        {ad.clicks}
                                    </td>
                                </tr>
                            ))}
                            {ads.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                                        Veri bulunamadı. Lütfen bir müşteri seçip "Veri Çek" butonuna basın.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}
