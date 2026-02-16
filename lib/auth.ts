import { cookies } from "next/headers"
import { sql } from "./db"

export type Session = {
  id: number
  name: string
  email: string
  role: "admin" | "editor" | "customer"
  company: string | null
  phone: string | null
  created_at: string
} | null

export async function getSession(): Promise<Session> {
  const cookieStore = await cookies()
  const sessionToken = cookieStore.get("session_token")?.value
  if (!sessionToken) return null

  const rows: any[] = await sql`
    SELECT id, full_name as name, email, role, company_name as company, phone, created_at
    FROM users
    WHERE id = ${sessionToken}
  `
  return (rows[0] as Session) || null
}

export async function requireAuth() {
  const session = await getSession()
  if (!session) {
    throw new Error("UNAUTHORIZED")
  }
  return session
}

export async function requireAdmin() {
  const session = await getSession()
  if (!session || session.role !== "admin") {
    throw new Error("UNAUTHORIZED")
  }
  return session
}
