"use client"

import { useState, useEffect, useCallback } from "react"
import { Loader2, CreditCard, AlertTriangle, Check, Camera, FileImage, Film } from "lucide-react"
import { toast } from "sonner"

interface Subscription {
    id: number
    plan_name: string
    monthly_shoots: number
    monthly_posts: number
    monthly_stories: number
    price: number
    currency: string
    start_date: string
    end_date: string
    shoots_used: number
    posts_used: number
    stories_used: number
    payment_status: string
    payment_due_date: string
}

export default function SubscriptionPage() {
    const [subscription, setSubscription] = useState<Subscription | null>(null)
    const [loading, setLoading] = useState(true)

    const fetchSubscription = useCallback(async () => {
        try {
            const res = await fetch("/api/subscriptions")
            const data = await res.json()
            setSubscription(data.subscription || null)
        } catch { } finally { setLoading(false) }
    }, [])

    useEffect(() => { fetchSubscription() }, [fetchSubscription])

    // Payment reminder logic
    const getPaymentWarning = () => {
        if (!subscription) return null
        if (subscription.payment_status === "paid") return null
        const dueDate = new Date(subscription.payment_due_date)
        const today = new Date()
        const diffDays = Math.ceil((dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))

        if (diffDays <= 0) {
            return { type: "overdue", message: `Ödemeniz ${Math.abs(diffDays)} gün gecikmiş durumda!`, color: "bg-red-50 border-red-200 text-red-800" }
        } else if (diffDays <= 7) {
            return { type: "warning", message: `Ödeme tarihinize ${diffDays} gün kaldı.`, color: "bg-yellow-50 border-yellow-200 text-yellow-800" }
        } else if (diffDays <= 14) {
            return { type: "info", message: `Ödeme tarihinize ${diffDays} gün kaldı.`, color: "bg-blue-50 border-blue-200 text-blue-800" }
        }
        return null
    }

    const paymentWarning = subscription ? getPaymentWarning() : null

    const getProgress = (used: number, total: number) => {
        if (total === 0) return 0
        return Math.min((used / total) * 100, 100)
    }

    return (
        <div className="flex flex-col gap-6">
            <div>
                <h1 className="text-2xl font-bold text-foreground">Abonelik</h1>
                <p className="text-sm text-muted-foreground">Planınız ve aylık kullanım haklarınız</p>
            </div>

            {loading ? (
                <div className="flex justify-center py-20"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
            ) : !subscription ? (
                <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border py-16 text-center">
                    <CreditCard className="h-12 w-12 text-muted-foreground/30" />
                    <p className="text-lg font-medium text-muted-foreground">Henüz bir abonelik planınız yok</p>
                    <p className="text-sm text-muted-foreground">Yöneticiniz size bir plan atayacaktır.</p>
                </div>
            ) : (
                <>
                    {/* Payment Warning Banner */}
                    {paymentWarning && (
                        <div className={`flex items-center gap-3 rounded-xl border p-4 ${paymentWarning.color}`}>
                            <AlertTriangle className="h-5 w-5 shrink-0" />
                            <div>
                                <p className="font-semibold text-sm">{paymentWarning.type === "overdue" ? "Ödeme Gecikmiş!" : "Ödeme Hatırlatması"}</p>
                                <p className="text-sm">{paymentWarning.message}</p>
                                <p className="text-xs mt-1">Ödeme tarihi: {new Date(subscription.payment_due_date).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" })}</p>
                            </div>
                        </div>
                    )}

                    {/* Plan Info Card */}
                    <div className="rounded-xl border border-border bg-card p-6 space-y-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-xl font-bold text-card-foreground">{subscription.plan_name} Plan</h2>
                                <p className="text-sm text-muted-foreground">
                                    {new Date(subscription.start_date).toLocaleDateString("tr-TR")} — {new Date(subscription.end_date).toLocaleDateString("tr-TR")}
                                </p>
                            </div>
                            <div className="text-right">
                                <p className="text-2xl font-bold text-primary">₺{subscription.price.toLocaleString("tr-TR")}</p>
                                <p className="text-xs text-muted-foreground">/ay</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${subscription.payment_status === "paid" ? "bg-green-100 text-green-800" : subscription.payment_status === "overdue" ? "bg-red-100 text-red-800" : "bg-yellow-100 text-yellow-800"}`}>
                                {subscription.payment_status === "paid" ? "✅ Ödendi" : subscription.payment_status === "overdue" ? "❌ Gecikmiş" : "⏳ Ödeme Bekleniyor"}
                            </span>
                        </div>
                    </div>

                    {/* Usage Progress */}
                    <div className="grid gap-4 md:grid-cols-3">
                        {/* Shoots */}
                        <div className="rounded-xl border border-border bg-card p-5 space-y-3">
                            <div className="flex items-center gap-2">
                                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-purple-100"><Camera className="h-4 w-4 text-purple-600" /></div>
                                <div>
                                    <p className="text-sm font-semibold text-card-foreground">Çekim Hakkı</p>
                                    <p className="text-xs text-muted-foreground">{subscription.shoots_used} / {subscription.monthly_shoots}</p>
                                </div>
                            </div>
                            <div className="w-full bg-muted rounded-full h-2.5">
                                <div className="bg-purple-500 h-2.5 rounded-full transition-all" style={{ width: `${getProgress(subscription.shoots_used, subscription.monthly_shoots)}%` }} />
                            </div>
                            <p className="text-xs text-muted-foreground">{subscription.monthly_shoots - subscription.shoots_used} çekim hakkınız kaldı</p>
                        </div>

                        {/* Posts */}
                        <div className="rounded-xl border border-border bg-card p-5 space-y-3">
                            <div className="flex items-center gap-2">
                                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-100"><FileImage className="h-4 w-4 text-blue-600" /></div>
                                <div>
                                    <p className="text-sm font-semibold text-card-foreground">Gönderi Hakkı</p>
                                    <p className="text-xs text-muted-foreground">{subscription.posts_used} / {subscription.monthly_posts}</p>
                                </div>
                            </div>
                            <div className="w-full bg-muted rounded-full h-2.5">
                                <div className="bg-blue-500 h-2.5 rounded-full transition-all" style={{ width: `${getProgress(subscription.posts_used, subscription.monthly_posts)}%` }} />
                            </div>
                            <p className="text-xs text-muted-foreground">{subscription.monthly_posts - subscription.posts_used} gönderi hakkınız kaldı</p>
                        </div>

                        {/* Stories */}
                        <div className="rounded-xl border border-border bg-card p-5 space-y-3">
                            <div className="flex items-center gap-2">
                                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-100"><Film className="h-4 w-4 text-orange-600" /></div>
                                <div>
                                    <p className="text-sm font-semibold text-card-foreground">Hikaye Hakkı</p>
                                    <p className="text-xs text-muted-foreground">{subscription.stories_used} / {subscription.monthly_stories}</p>
                                </div>
                            </div>
                            <div className="w-full bg-muted rounded-full h-2.5">
                                <div className="bg-orange-500 h-2.5 rounded-full transition-all" style={{ width: `${getProgress(subscription.stories_used, subscription.monthly_stories)}%` }} />
                            </div>
                            <p className="text-xs text-muted-foreground">{subscription.monthly_stories - subscription.stories_used} hikaye hakkınız kaldı</p>
                        </div>
                    </div>
                </>
            )}
        </div>
    )
}
