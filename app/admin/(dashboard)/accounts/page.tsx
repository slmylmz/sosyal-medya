"use client"

import { useState, useEffect, useCallback } from "react"
import { PLATFORM_LABELS } from "@/lib/types"
import type { Platform } from "@/lib/types"
import { PlatformIcon } from "@/components/platform-icon"
import { Loader2, Globe, Search, Trash2, Plus, X, User } from "lucide-react"
import { toast } from "sonner"
import { MockLoginModal } from "@/components/mock-login-modal"

interface AdminAccount {
  id: number
  user_id: number
  platform: Platform
  username: string
  followers_count: number
  following_count: number
  posts_count: number
  engagement_rate: string
  user_name?: string
  user_email?: string
}

interface User {
  id: number
  name: string
  email: string
}

const PLATFORMS: Platform[] = ["instagram", "twitter", "facebook", "youtube", "tiktok", "linkedin"]

function AdminAddAccountModal({
  open,
  onClose,
  onAdded,
}: {
  open: boolean
  onClose: () => void
  onAdded: () => void
}) {
  const [step, setStep] = useState<"user" | "platform">("user")
  const [users, setUsers] = useState<User[]>([])
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [selectedPlatform, setSelectedPlatform] = useState<Platform | null>(null)
  const [loadingUsers, setLoadingUsers] = useState(false)
  const [searchUser, setSearchUser] = useState("")
  const [loading, setLoading] = useState(false)

  // Fetch users when modal opens
  useEffect(() => {
    if (open) {
      setStep("user")
      setSelectedUser(null)
      setSelectedPlatform(null)
      setSearchUser("")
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

  const handleLogin = async (data: any) => {
    if (!selectedUser) return

    setLoading(true)
    try {
      const res = await fetch("/api/social-accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: selectedUser.id,
          platform: selectedPlatform,
          username: data.username,
          followers: data.followers,
          following: data.following,
          posts: data.posts,
          engagement_rate: data.engagement_rate,
        }),
      })

      if (!res.ok) {
        const errorData = await res.json()
        toast.error(errorData.error || "Hesap bağlanamadı")
        return
      }

      toast.success(`${selectedUser.name} için hesap başarıyla bağlandı`)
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
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
        <div className="w-full max-w-md rounded-xl border border-border bg-card shadow-lg overflow-hidden flex flex-col max-h-[90vh]">
          <div className="flex items-center justify-between border-b border-border p-4 bg-muted/30 shrink-0">
            <div>
              <h2 className="text-lg font-semibold text-card-foreground">
                {step === "user" ? "Kullanıcı Seç" : "Platform Seç"}
              </h2>
              <p className="text-xs text-muted-foreground">
                {step === "user"
                  ? "Hesap eklenecek müşteriyi seçin"
                  : `${selectedUser?.name} için platform seçin`}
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
                          setStep("platform")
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
            <div className="flex flex-col flex-1 overflow-hidden">
              <div className="p-4 bg-muted/20 border-b border-border flex items-center gap-2">
                <button
                  onClick={() => setStep("user")}
                  className="text-xs text-primary hover:underline hover:text-primary/80 font-medium"
                >
                  ← Kullanıcı Değiştir
                </button>
                <span className="text-xs text-muted-foreground">|</span>
                <span className="text-xs font-semibold text-foreground flex items-center gap-1">
                  <User className="h-3 w-3" /> {selectedUser?.name}
                </span>
              </div>

              <div className="p-4 grid grid-cols-2 gap-3 overflow-y-auto">
                {PLATFORMS.map((platform) => (
                  <button
                    key={platform}
                    onClick={() => setSelectedPlatform(platform)}
                    className="flex flex-col items-center justify-center gap-3 rounded-lg border border-border bg-card p-4 transition-all hover:bg-muted/50 hover:scale-[1.02] active:scale-[0.98] focus:ring-2 ring-primary/20 outline-none"
                  >
                    <div className="p-3 rounded-full bg-muted/30">
                      <PlatformIcon platform={platform} size="lg" />
                    </div>
                    <span className="text-sm font-medium text-card-foreground">{PLATFORM_LABELS[platform]}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {selectedPlatform && (
        <MockLoginModal
          platform={selectedPlatform}
          onClose={() => setSelectedPlatform(null)}
          onLogin={handleLogin}
        />
      )}
    </>
  )
}

export default function AdminAccountsPage() {
  const [accounts, setAccounts] = useState<AdminAccount[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [showModal, setShowModal] = useState(false)

  const fetchAccounts = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/accounts")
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

  const filteredAccounts = accounts.filter(
    (a) =>
      a.username.toLowerCase().includes(search.toLowerCase()) ||
      (a.user_name || "").toLowerCase().includes(search.toLowerCase()) ||
      PLATFORM_LABELS[a.platform].toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Sosyal Hesap Yonetimi</h1>
          <p className="mt-1 text-sm text-muted-foreground">Tum musterilerin sosyal medya hesaplari</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" />
          Hesap Ekle
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Hesap, musteri veya platform ara..."
          className="w-full rounded-lg border border-input bg-card py-2.5 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
        />
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      ) : filteredAccounts.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border py-16 text-center">
          <Globe className="h-10 w-10 text-muted-foreground/40" />
          <p className="text-muted-foreground">Sosyal hesap bulunamadi</p>
        </div>
      ) : (
        <div className="rounded-lg border border-border bg-card">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Hesap</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Musteri</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Takipci</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Takip</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Gonderi</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Etkilesim</th>
                  <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">Islemler</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredAccounts.map((account) => (
                  <tr key={account.id} className="transition-colors hover:bg-muted/50">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <PlatformIcon platform={account.platform} />
                        <div>
                          <p className="text-sm font-medium text-card-foreground">{PLATFORM_LABELS[account.platform]}</p>
                          <p className="text-xs text-muted-foreground">@{account.username}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex flex-col">
                        <span className="text-sm text-card-foreground">{account.user_name}</span>
                        <span className="text-xs text-muted-foreground">{account.user_email}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-sm font-semibold text-card-foreground">
                      {account.followers_count.toLocaleString("tr-TR")}
                    </td>
                    <td className="px-5 py-3 text-sm text-card-foreground">
                      {account.following_count.toLocaleString("tr-TR")}
                    </td>
                    <td className="px-5 py-3 text-sm text-card-foreground">
                      {account.posts_count.toLocaleString("tr-TR")}
                    </td>
                    <td className="px-5 py-3 text-sm font-medium text-success">
                      %{account.engagement_rate}
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end">
                        <button
                          onClick={async () => {
                            if (!confirm("Bu hesabi silmek istediginize emin misiniz?")) return
                            try {
                              await fetch(`/api/social-accounts?id=${account.id}`, { method: "DELETE" })
                              toast.success("Hesap silindi")
                              fetchAccounts()
                            } catch {
                              toast.error("Silinemedi")
                            }
                          }}
                          className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                          aria-label="Hesabi sil"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <AdminAddAccountModal
        open={showModal}
        onClose={() => setShowModal(false)}
        onAdded={fetchAccounts}
      />
    </div>
  )
}
