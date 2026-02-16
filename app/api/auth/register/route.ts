import { NextResponse } from "next/server"
import { sql } from "@/lib/db"
import bcrypt from "bcryptjs"
import { cookies } from "next/headers"

export async function POST(request: Request) {
  try {
    const { name, email, password, company, phone } = await request.json()

    if (!name || !email || !password) {
      return NextResponse.json({ error: "Ad, e-posta ve sifre gereklidir" }, { status: 400 })
    }

    if (password.length < 6) {
      return NextResponse.json({ error: "Sifre en az 6 karakter olmalidir" }, { status: 400 })
    }

    const existing = await sql`SELECT id FROM users WHERE email = ${email}`
    if (existing.length > 0) {
      return NextResponse.json({ error: "Bu e-posta zaten kayitli" }, { status: 409 })
    }

    const passwordHash = await bcrypt.hash(password, 12)

    const rows = await sql`
      INSERT INTO users (full_name, email, password_hash, role, company_name, phone)
      VALUES (${name}, ${email}, ${passwordHash}, 'customer', ${company || null}, ${phone || null})
      RETURNING id, full_name as name, email, role
    `

    const user = rows[0]

    const cookieStore = await cookies()
    cookieStore.set("session_token", String(user.id), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
    })

    return NextResponse.json({ user })
  } catch {
    return NextResponse.json({ error: "Sunucu hatasi" }, { status: 500 })
  }
}
