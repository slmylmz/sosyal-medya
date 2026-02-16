"use client"

import { useState, useEffect } from "react"
import { Save, Loader2, Eye, EyeOff } from "lucide-react"
import { toast } from "sonner"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

// Map platforms to their config keys
const PLATFORM_CONFIGS = {
    google: {
        label: "Google / YouTube",
        fields: [
            { key: "google_client_id", label: "Client ID" },
            { key: "google_client_secret", label: "Client Secret", type: "password" },
            { key: "google_redirect_uri", label: "Redirect URI", readOnly: true, value: "${process.env.NEXT_PUBLIC_APP_URL}/api/auth/social/google/callback" }
        ]
    },
    instagram: {
        label: "Instagram (Meta)",
        fields: [
            { key: "instagram_client_id", label: "App ID" },
            { key: "instagram_client_secret", label: "App Secret", type: "password" },
            { key: "instagram_redirect_uri", label: "Redirect URI", readOnly: true, value: "${process.env.NEXT_PUBLIC_APP_URL}/api/auth/social/instagram/callback" }
        ]
    },
    twitter: {
        label: "Twitter (X)",
        fields: [
            { key: "twitter_client_id", label: "Client ID" },
            { key: "twitter_client_secret", label: "Client Secret", type: "password" },
            { key: "twitter_redirect_uri", label: "Redirect URI", readOnly: true, value: "${process.env.NEXT_PUBLIC_APP_URL}/api/auth/social/twitter/callback" }
        ]
    },
    linkedin: {
        label: "LinkedIn",
        fields: [
            { key: "linkedin_client_id", label: "Client ID" },
            { key: "linkedin_client_secret", label: "Client Secret", type: "password" },
            { key: "linkedin_redirect_uri", label: "Redirect URI", readOnly: true, value: "${process.env.NEXT_PUBLIC_APP_URL}/api/auth/social/linkedin/callback" }
        ]
    }
}

export default function SettingsPage() {
    const [settings, setSettings] = useState<Record<string, string>>({})
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [showSecrets, setShowSecrets] = useState<Record<string, boolean>>({})

    useEffect(() => {
        fetchSettings()
    }, [])

    async function fetchSettings() {
        try {
            const res = await fetch("/api/admin/settings")
            if (!res.ok) throw new Error("Ayarlar yuklenemedi")
            const data = await res.json()
            setSettings(data)
        } catch {
            toast.error("Ayarlar yuklenirken hata olustu")
        } finally {
            setLoading(false)
        }
    }

    async function handleSave(platformKey: string) {
        setSaving(true)
        const platformFields = PLATFORM_CONFIGS[platformKey as keyof typeof PLATFORM_CONFIGS].fields
        const updates: Record<string, string> = {}

        // Only send fields that belong to this platform and exclude readOnly ones
        platformFields.forEach(field => {
            if (!field.readOnly) {
                updates[field.key] = settings[field.key] || ""
            }
        })

        try {
            const res = await fetch("/api/admin/settings", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(updates),
            })

            if (!res.ok) throw new Error("Kaydedilemedi")
            toast.success("Ayarlar kaydedildi")
        } catch {
            toast.error("Kaydetme basarisiz")
        } finally {
            setSaving(false)
        }
    }

    const toggleShowSecret = (key: string) => {
        setShowSecrets(prev => ({ ...prev, [key]: !prev[key] }))
    }

    if (loading) {
        return <div className="flex justify-center p-10"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
    }

    return (
        <div className="flex flex-col gap-6 max-w-4xl">
            <div>
                <h1 className="text-2xl font-bold text-foreground">Sistem Ayarlari</h1>
                <p className="text-sm text-muted-foreground">Sosyal medya API entegrasyon ayarlarini yonetin.</p>
            </div>

            <div className="rounded-xl border border-border bg-card">
                <Tabs defaultValue="google" className="w-full">
                    <div className="border-b border-border px-4 pt-2">
                        <TabsList className="bg-transparent h-auto p-0 gap-6">
                            {Object.entries(PLATFORM_CONFIGS).map(([key, config]) => (
                                <TabsTrigger
                                    key={key}
                                    value={key}
                                    className="rounded-none border-b-2 border-transparent px-2 py-3 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
                                >
                                    {config.label}
                                </TabsTrigger>
                            ))}
                        </TabsList>
                    </div>

                    {Object.entries(PLATFORM_CONFIGS).map(([key, config]) => (
                        <TabsContent key={key} value={key} className="p-6 space-y-6">
                            <div className="space-y-4">
                                {config.fields.map((field) => (
                                    <div key={field.key} className="grid gap-2">
                                        <label className="text-sm font-medium text-card-foreground">
                                            {field.label}
                                        </label>
                                        <div className="relative">
                                            <input
                                                type={field.readOnly ? "text" : (field.type === "password" && !showSecrets[field.key] ? "password" : "text")}
                                                value={field.readOnly ? field.value?.replace("${process.env.NEXT_PUBLIC_APP_URL}", typeof window !== 'undefined' ? window.location.origin : "") : (settings[field.key] || "")}
                                                onChange={(e) => {
                                                    const val = e.target.value
                                                    !field.readOnly && setSettings(prev => ({ ...prev, [field.key]: val }))
                                                }}
                                                readOnly={field.readOnly}
                                                className={`w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring ${field.readOnly ? "bg-muted text-muted-foreground" : ""}`}
                                                placeholder={field.type === "password" ? "••••••••" : ""}
                                            />
                                            {field.type === "password" && (
                                                <button
                                                    type="button"
                                                    onClick={() => toggleShowSecret(field.key)}
                                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                                >
                                                    {showSecrets[field.key] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="flex justify-end pt-4 border-t border-border">
                                <button
                                    onClick={() => handleSave(key)}
                                    disabled={saving}
                                    className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
                                >
                                    {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                                    Kaydet
                                </button>
                            </div>
                        </TabsContent>
                    ))}
                </Tabs>
            </div>
        </div>
    )
}
