"use client"

import { useState, useEffect, useCallback } from "react"
import { Users, Plus, Pencil, Trash2, Loader2, X, Search } from "lucide-react"
import { toast } from "sonner"

interface UserRow {
  id: number
  name: string
  email: string
  role: string
  company: string | null
  phone: string | null
  created_at: string
  account_count: number
  request_count: number
}

function UserModal({
  open,
  onClose,
  onSaved,
  user,
}: {
  open: boolean
  onClose: () => void
  onSaved: () => void
  user: UserRow | null
}) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "customer",
    company: "",
    phone: "",
  })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name,
        email: user.email,
        password: "",
        role: user.role,
        company: user.company || "",
        phone: user.phone || "",
      })
    } else {
      setForm({ name: "", email: "", password: "", role: "customer", company: "", phone: "" })
    }
  }, [user, open])

  function updateField(key: string, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      const method = user ? "PUT" : "POST"
      const body = user
        ? { id: user.id, ...form, password: form.password || undefined }
        : form

      const res = await fetch("/api/admin/users", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })

      if (!res.ok) {
        const data = await res.json()
        toast.error(data.error || "Islem basarisiz")
        return
      }

      toast.success(user ? "Kullanici guncellendi" : "Kullanici olusturuldu")
      onSaved()
      onClose()
    } catch {
      toast.error("Bir hata olustu")
    } finally {
      setLoading(false)
    }
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-lg border border-border bg-card p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-card-foreground">
            {user ? "Kullaniciyi Duzenle" : "Yeni Kullanici"}
          </h2>
          <button onClick={onClose} className="rounded-md p-1 text-muted-foreground hover:text-foreground">
            <X className="h-4 w-4" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-card-foreground">Ad Soyad</label>
            <input
              required
              value={form.name}
              onChange={(e) => updateField("name", e.target.value)}
              className="rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-card-foreground">E-posta</label>
            <input
              required
              type="email"
              value={form.email}
              onChange={(e) => updateField("email", e.target.value)}
              className="rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-card-foreground">
              Sifre {user && <span className="text-xs text-muted-foreground">(bos birakirsaniz degismez)</span>}
            </label>
            <input
              type="password"
              required={!user}
              minLength={6}
              value={form.password}
              onChange={(e) => updateField("password", e.target.value)}
              className="rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
              placeholder={user ? "Degistirmek icin yazin" : "En az 6 karakter"}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-card-foreground">Rol</label>
            <select
              value={form.role}
              onChange={(e) => updateField("role", e.target.value)}
              className="rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
            >
              <option value="customer">Musteri</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-card-foreground">Sirket</label>
              <input
                value={form.company}
                onChange={(e) => updateField("company", e.target.value)}
                className="rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-card-foreground">Telefon</label>
              <input
                value={form.phone}
                onChange={(e) => updateField("phone", e.target.value)}
                className="rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="mt-2 flex items-center justify-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {user ? "Guncelle" : "Olustur"}
          </button>
        </form>
      </div>
    </div>
  )
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserRow[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editUser, setEditUser] = useState<UserRow | null>(null)
  const [search, setSearch] = useState("")

  const fetchUsers = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/users")
      const data = await res.json()
      setUsers(data.users || [])
    } catch {
      toast.error("Kullanicilar yuklenemedi")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchUsers()
  }, [fetchUsers])

  async function handleDelete(id: number) {
    if (!confirm("Bu kullaniciyi ve tum verilerini silmek istediginize emin misiniz?")) return
    try {
      await fetch(`/api/admin/users?id=${id}`, { method: "DELETE" })
      toast.success("Kullanici silindi")
      fetchUsers()
    } catch {
      toast.error("Silinemedi")
    }
  }

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      (u.company || "").toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Kullanici Yonetimi</h1>
          <p className="mt-1 text-sm text-muted-foreground">Tum musterileri ve adminleri yonetin</p>
        </div>
        <button
          onClick={() => {
            setEditUser(null)
            setShowModal(true)
          }}
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" />
          Yeni Kullanici
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Kullanici ara..."
          className="w-full rounded-lg border border-input bg-card py-2.5 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
        />
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      ) : filteredUsers.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border py-16 text-center">
          <Users className="h-10 w-10 text-muted-foreground/40" />
          <p className="text-muted-foreground">
            {search ? "Aramayla eslesen kullanici bulunamadi" : "Henuz kullanici yok"}
          </p>
        </div>
      ) : (
        <div className="rounded-lg border border-border bg-card">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Kullanici
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Rol
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Sirket
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Hesap
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Talep
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Kayit
                  </th>
                  <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Islemler
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="transition-colors hover:bg-muted/50">
                    <td className="px-5 py-3">
                      <div className="flex flex-col">
                        <span className="text-sm font-medium text-card-foreground">{user.name}</span>
                        <span className="text-xs text-muted-foreground">{user.email}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          user.role === "admin"
                            ? "bg-primary/10 text-primary"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {user.role === "admin" ? "Admin" : "Musteri"}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-sm text-card-foreground">{user.company || "-"}</td>
                    <td className="px-5 py-3 text-sm text-card-foreground">{user.account_count}</td>
                    <td className="px-5 py-3 text-sm text-card-foreground">{user.request_count}</td>
                    <td className="px-5 py-3 text-sm text-muted-foreground">
                      {new Date(user.created_at).toLocaleDateString("tr-TR")}
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => {
                            setEditUser(user)
                            setShowModal(true)
                          }}
                          className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary"
                          aria-label="Duzenle"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(user.id)}
                          className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                          aria-label="Sil"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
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

      <UserModal
        open={showModal}
        onClose={() => {
          setShowModal(false)
          setEditUser(null)
        }}
        onSaved={fetchUsers}
        user={editUser}
      />
    </div>
  )
}
