"use client"

import { useState, useEffect, useCallback } from "react"
import { PlatformIcon } from "@/components/platform-icon"
import { PLATFORM_LABELS } from "@/lib/types"
import type { Platform, SocialAccount } from "@/lib/types"
import { Plus, Trash2, Loader2, Globe, X } from "lucide-react"
import { toast } from "sonner"

const PLATFORMS: Platform[] = ["instagram", "twitter", "facebook", "youtube", "tiktok", "linkedin"]

// import { MockLoginModal } from "@/components/mock-login-modal"

function AddAccountModal({
  open,
  onClose,
  onAdded,
}: {
  open: boolean
  onClose: () => void
  onAdded: () => void
}) {
  /*
  const handleLogin = async (data: any) => {
    // ... Mock implementation removed ...
  }
  */

  const handleConnect = (platform: Platform) => {
    // Redirect to backend connect route which handles OAuth initiation
    window.location.href = `/api/auth/social/${platform}/connect`
  }

  if (!open) return null

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
        <div className="w-full max-w-md rounded-xl border border-border bg-card shadow-lg overflow-hidden">
          <div className="flex items-center justify-between border-b border-border p-4 bg-muted/30">
            <div>
              <h2 className="text-lg font-semibold text-card-foreground">Hesap Bağla</h2>
              <p className="text-xs text-muted-foreground">Bağlamak istediğiniz platformu seçin</p>
            </div>
            <button
              onClick={onClose}
              className="rounded-full p-1 hover:bg-muted transition-colors"
            >
              <X className="h-4 w-4 text-muted-foreground" />
            </button>
          </div>

          <div className="p-4 grid grid-cols-2 gap-3">
            {PLATFORMS.map((platform) => (
              <button
                key={platform}
                onClick={() => handleConnect(platform)}
                className="flex flex-col items-center justify-center gap-3 rounded-lg border border-border bg-card p-4 transition-all hover:bg-muted/50 hover:scale-[1.02] active:scale-[0.98] focus:ring-2 ring-primary/20 outline-none"
              >
                <div className="p-3 rounded-full bg-muted/30">
                  <PlatformIcon platform={platform} size="lg" />
                </div>
                <span className="text-sm font-medium text-card-foreground">{PLATFORM_LABELS[platform]}</span>
              </button>
            ))}
          </div>

          <div className="p-4 bg-muted/20 border-t border-border">
            <p className="text-xs text-center text-muted-foreground">
              Hesaplarınızı bağlayarak gönderi paylaşabilir ve istatistikleri takip edebilirsiniz.
              Yönlendirileceğiniz sayfada izin vermeniz gerekmektedir.
            </p>
          </div>
        </div>
      </div>
    </>
  )
}

export default function AccountsPage() {
  const [accounts, setAccounts] = useState<SocialAccount[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)

  const fetchAccounts = useCallback(async () => {
    try {
      const res = await fetch("/api/social-accounts")
      const data = await res.json()
      setAccounts(data.accounts || [])
    } catch {
      toast.error("Hesaplar yuklenemedi")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchAccounts()
  }, [fetchAccounts])

  async function handleDelete(id: number) {
    if (!confirm("Bu hesabi silmek istediginize emin misiniz?")) return
    try {
      await fetch(`/api/social-accounts?id=${id}`, { method: "DELETE" })
      toast.success("Hesap silindi")
      fetchAccounts()
    } catch {
      toast.error("Silinemedi")
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Sosyal Hesaplar</h1>
          <p className="mt-1 text-sm text-muted-foreground">Sosyal medya hesaplarinizi yonetin</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" />
          Hesap Ekle
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      ) : accounts.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border py-16 text-center">
          <Globe className="h-10 w-10 text-muted-foreground/40" />
          <p className="text-muted-foreground">Henuz sosyal hesap eklenmemis</p>
          <button
            onClick={() => setShowModal(true)}
            className="text-sm font-medium text-primary hover:underline"
          >
            Ilk hesabinizi ekleyin
          </button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {accounts.map((account) => (
            <div
              key={account.id}
              className="flex flex-col gap-4 rounded-lg border border-border bg-card p-5"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <PlatformIcon platform={account.platform} size="lg" />
                  <div>
                    <p className="font-semibold text-card-foreground">
                      {PLATFORM_LABELS[account.platform]}
                    </p>
                    <p className="text-sm text-muted-foreground">@{account.username}</p>
                  </div>
                </div>
                <button
                  onClick={() => handleDelete(account.id)}
                  className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                  aria-label="Hesabi sil"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-md bg-muted px-3 py-2">
                  <p className="text-lg font-bold text-card-foreground">
                    {account.followers_count.toLocaleString("tr-TR")}
                  </p>
                  <p className="text-xs text-muted-foreground">Takipci</p>
                </div>
                <div className="rounded-md bg-muted px-3 py-2">
                  <p className="text-lg font-bold text-card-foreground">
                    {account.following_count.toLocaleString("tr-TR")}
                  </p>
                  <p className="text-xs text-muted-foreground">Takip</p>
                </div>
                <div className="rounded-md bg-muted px-3 py-2">
                  <p className="text-lg font-bold text-card-foreground">
                    {account.posts_count.toLocaleString("tr-TR")}
                  </p>
                  <p className="text-xs text-muted-foreground">Gonderi</p>
                </div>
                <div className="rounded-md bg-muted px-3 py-2">
                  <p className="text-lg font-bold text-card-foreground">
                    %{account.engagement_rate}
                  </p>
                  <p className="text-xs text-muted-foreground">Etkilesim</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <AddAccountModal
        open={showModal}
        onClose={() => setShowModal(false)}
        onAdded={fetchAccounts}
      />
    </div>
  )
}
