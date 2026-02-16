"use client"

import { useState, useEffect, useCallback } from "react"
import { Loader2, CreditCard, Users, Package, Check } from "lucide-react"
import { toast } from "sonner"

interface Plan {
    id: number
    name: string
    description: string
    monthly_shoots: number
    monthly_posts: number
    monthly_stories: number
    price: number
    currency: string
}

interface UserSubscription {
    id: number
    user_id: number
    plan_name: string
    price: number
    currency: string
    user_name: string
    email: string
    company_name: string
    start_date: string
    end_date: string
    shoots_used: number
    posts_used: number
    stories_used: number
    payment_status: string
    payment_due_date: string
}

interface Customer {
    id: number
    full_name: string
    email: string
    company_name: string
}

const PAYMENT_LABELS: Record<string, string> = { pending: "Bekliyor", paid: "Ödendi", overdue: "Gecikmiş", cancelled: "İptal" }
const PAYMENT_COLORS: Record<string, string> = { pending: "bg-yellow-100 text-yellow-800", paid: "bg-green-100 text-green-800", overdue: "bg-red-100 text-red-800", cancelled: "bg-gray-100 text-gray-800" }

export default function AdminSubscriptionsPage() {
    const [plans, setPlans] = useState<Plan[]>([])
    const [subscriptions, setSubscriptions] = useState<UserSubscription[]>([])
    const [customers, setCustomers] = useState<Customer[]>([])
    const [loading, setLoading] = useState(true)
    const [showAssign, setShowAssign] = useState(false)
    const [selectedUserId, setSelectedUserId] = useState("")
    const [selectedPlanId, setSelectedPlanId] = useState("")
    const [assigning, setAssigning] = useState(false)

    const fetchData = useCallback(async () => {
        try {
            const [subRes, usersRes] = await Promise.all([
                fetch("/api/subscriptions"),
                fetch("/api/admin/users"),
            ])
            const subData = await subRes.json()
            const usersData = await usersRes.json()
            setPlans(subData.plans || [])
            setSubscriptions(subData.allSubscriptions || [])
            setCustomers((usersData.users || []).filter((u: any) => u.role === "customer"))
        } catch { toast.error("Veriler yüklenemedi") } finally { setLoading(false) }
    }, [])

    useEffect(() => { fetchData() }, [fetchData])

    const handleAssign = async () => {
        if (!selectedUserId || !selectedPlanId) return
        setAssigning(true)
        try {
            const res = await fetch("/api/subscriptions", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ user_id: Number(selectedUserId), plan_id: Number(selectedPlanId) }),
            })
            if (res.ok) {
                toast.success("Plan atandı")
                setShowAssign(false)
                setSelectedUserId("")
                setSelectedPlanId("")
                fetchData()
            }
        } catch { toast.error("Hata oluştu") } finally { setAssigning(false) }
    }

    return (
        <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-foreground">Abonelik Planları</h1>
                    <p className="text-sm text-muted-foreground">Müşterilere plan atayın ve çekim haklarını yönetin</p>
                </div>
                <button onClick={() => setShowAssign(true)} className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
                    <Package className="h-4 w-4" /> Plan Ata
                </button>
            </div>

            {loading ? (
                <div className="flex justify-center py-20"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
            ) : (
                <>
                    {/* Plans Grid */}
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                        {plans.map(plan => (
                            <div key={plan.id} className="rounded-xl border border-border bg-card p-5 space-y-3">
                                <h3 className="text-lg font-bold text-card-foreground">{plan.name}</h3>
                                <p className="text-xs text-muted-foreground">{plan.description}</p>
                                <p className="text-2xl font-bold text-primary">₺{plan.price.toLocaleString("tr-TR")}<span className="text-sm font-normal text-muted-foreground">/ay</span></p>
                                <div className="space-y-1.5 text-sm text-muted-foreground">
                                    <div className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-green-500" />{plan.monthly_shoots} Çekim</div>
                                    <div className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-green-500" />{plan.monthly_posts} Gönderi</div>
                                    <div className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-green-500" />{plan.monthly_stories} Hikaye</div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Active Subscriptions */}
                    <h2 className="text-lg font-semibold text-foreground">Aktif Abonelikler</h2>
                    {subscriptions.length === 0 ? (
                        <div className="border border-dashed border-border rounded-lg py-10 text-center">
                            <p className="text-muted-foreground">Henüz kimseye plan atanmamış</p>
                        </div>
                    ) : (
                        <div className="rounded-xl border border-border overflow-hidden">
                            <table className="w-full text-sm">
                                <thead className="bg-muted/50">
                                    <tr>
                                        <th className="text-left px-4 py-3 font-medium">Müşteri</th>
                                        <th className="text-left px-4 py-3 font-medium">Plan</th>
                                        <th className="text-left px-4 py-3 font-medium">Kullanım</th>
                                        <th className="text-left px-4 py-3 font-medium">Ödeme</th>
                                        <th className="text-left px-4 py-3 font-medium">Bitiş</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {subscriptions.map(sub => (
                                        <tr key={sub.id} className="border-t border-border">
                                            <td className="px-4 py-3">
                                                <p className="font-medium">{sub.user_name}</p>
                                                <p className="text-xs text-muted-foreground">{sub.email}</p>
                                            </td>
                                            <td className="px-4 py-3 font-medium">{sub.plan_name}</td>
                                            <td className="px-4 py-3 text-xs space-y-0.5">
                                                <div>Çekim: {sub.shoots_used} kullanıldı</div>
                                                <div>Gönderi: {sub.posts_used} kullanıldı</div>
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className={`text-xs px-2 py-1 rounded-full font-medium ${PAYMENT_COLORS[sub.payment_status]}`}>{PAYMENT_LABELS[sub.payment_status]}</span>
                                            </td>
                                            <td className="px-4 py-3 text-xs text-muted-foreground">{new Date(sub.end_date).toLocaleDateString("tr-TR")}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </>
            )}

            {/* Assign Plan Modal */}
            {showAssign && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
                    <div className="w-full max-w-md rounded-xl border border-border bg-card shadow-lg p-6 space-y-4">
                        <h2 className="text-lg font-semibold">Plan Ata</h2>
                        <div>
                            <label className="text-sm font-medium text-muted-foreground">Müşteri</label>
                            <select value={selectedUserId} onChange={e => setSelectedUserId(e.target.value)} className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:border-primary">
                                <option value="">Müşteri seçin...</option>
                                {customers.map(c => <option key={c.id} value={c.id}>{c.full_name} ({c.email})</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="text-sm font-medium text-muted-foreground">Plan</label>
                            <select value={selectedPlanId} onChange={e => setSelectedPlanId(e.target.value)} className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:border-primary">
                                <option value="">Plan seçin...</option>
                                {plans.map(p => <option key={p.id} value={p.id}>{p.name} - ₺{p.price.toLocaleString("tr-TR")}/ay</option>)}
                            </select>
                        </div>
                        <div className="flex gap-2 pt-2">
                            <button onClick={() => setShowAssign(false)} className="flex-1 rounded-lg border border-border py-2.5 text-sm font-medium hover:bg-muted">İptal</button>
                            <button onClick={handleAssign} disabled={assigning || !selectedUserId || !selectedPlanId} className="flex-1 rounded-lg bg-primary py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
                                {assigning ? "Atanıyor..." : "Plan Ata"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
