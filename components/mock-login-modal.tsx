"use client"

import { useState } from "react"
import { PlatformIcon } from "@/components/platform-icon"
import { PLATFORM_LABELS } from "@/lib/types"
import type { Platform } from "@/lib/types"
import { Loader2, X, Lock } from "lucide-react"
import { toast } from "sonner"

interface MockLoginModalProps {
    platform: Platform | null
    onClose: () => void
    onLogin: (data: {
        username: string;
        followers: number;
        following: number;
        posts: number;
        engagement_rate: number;
        access_token: string;
        token_expires_at: string;
    }) => void
}

export function MockLoginModal({ platform, onClose, onLogin }: MockLoginModalProps) {
    const [username, setUsername] = useState("")
    const [password, setPassword] = useState("")
    const [loading, setLoading] = useState(false)

    if (!platform) return null

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)

        // Simulate network delay
        await new Promise((resolve) => setTimeout(resolve, 1500))

        setLoading(false)

        // Mock data generation based on username
        const randomFollowers = Math.floor(Math.random() * 10000) + 500
        const randomFollowing = Math.floor(Math.random() * 1000) + 50
        const randomPosts = Math.floor(Math.random() * 200) + 10
        const randomEngagement = (Math.random() * 5 + 1).toFixed(2)

        // Mock Token generation
        const mockToken = `mock_token_${platform}_${Date.now()}_${Math.random().toString(36).substring(7)}`
        const tokenExpires = new Date()
        tokenExpires.setDate(tokenExpires.getDate() + 60) // Expires in 60 days

        toast.success(`${PLATFORM_LABELS[platform]} hesabı bağlandı`)
        onLogin({
            username,
            followers: randomFollowers,
            following: randomFollowing,
            posts: randomPosts,
            engagement_rate: Number(randomEngagement),
            access_token: mockToken,
            token_expires_at: tokenExpires.toISOString()
        })
        onClose()
    }

    // Theme colors for different platforms
    const platformColors: Record<Platform, string> = {
        instagram: "bg-gradient-to-r from-purple-500 to-pink-500",
        twitter: "bg-blue-400",
        facebook: "bg-blue-600",
        youtube: "bg-red-600",
        tiktok: "bg-black",
        linkedin: "bg-blue-700",
    }

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="w-full max-w-sm overflow-hidden rounded-xl bg-card shadow-2xl transition-all">
                {/* Header */}
                <div className={`${platformColors[platform]} p-6 text-white text-center relative`}>
                    <button
                        onClick={onClose}
                        className="absolute right-4 top-4 rounded-full bg-white/20 p-1 hover:bg-white/30 transition-colors"
                    >
                        <X className="h-4 w-4" />
                    </button>
                    <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-white text-3xl shadow-lg">
                        <PlatformIcon platform={platform} size="lg" />
                    </div>
                    <h2 className="text-xl font-bold">{PLATFORM_LABELS[platform]} ile Giriş Yap</h2>
                    <p className="text-sm opacity-90">Hesabınızı doğrulamak için bilgilerinizi girin</p>
                </div>

                {/* Form */}
                <div className="p-6">
                    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                        <div className="space-y-1">
                            <label className="text-xs font-medium text-muted-foreground uppercase opacity-70">Kullanıcı Adı</label>
                            <input
                                required
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                className="w-full rounded-lg border border-input bg-muted/50 px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                                placeholder="@kullaniciadi"
                            />
                        </div>

                        <div className="space-y-1">
                            <label className="text-xs font-medium text-muted-foreground uppercase opacity-70">Şifre</label>
                            <div className="relative">
                                <input
                                    required
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full rounded-lg border border-input bg-muted/50 px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all pr-10"
                                    placeholder="••••••••"
                                />
                                <Lock className="absolute right-3 top-2.5 h-4 w-4 text-muted-foreground opacity-50" />
                            </div>
                        </div>

                        <div className="mt-2 text-xs text-muted-foreground text-center bg-muted/30 p-2 rounded">
                            <Lock className="inline-block w-3 h-3 mr-1 mb-0.5" />
                            Bu güvenli bir simülasyondur. Gerçek şifrenizi girmenize gerek yoktur.
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className={`mt-2 flex w-full items-center justify-center gap-2 rounded-lg py-3 text-sm font-semibold text-white shadow-lg transition-transform active:scale-[0.98] ${platformColors[platform]} hover:opacity-90 disabled:opacity-70`}
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                    Doğrulanıyor...
                                </>
                            ) : (
                                "Giriş Yap ve İzin Ver"
                            )}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    )
}
