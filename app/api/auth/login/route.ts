import { NextResponse } from "next/server"
import { sql } from "@/lib/db"
import bcrypt from "bcryptjs"
import { cookies } from "next/headers"

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json()

    if (!email || !password) {
      return NextResponse.json({ error: "E-posta ve sifre gereklidir" }, { status: 400 })
    }

    const rows = await sql`SELECT * FROM users WHERE email = ${email}`
    const user = rows[0]

    if (!user) {
      return NextResponse.json({ error: "Gecersiz e-posta veya sifre" }, { status: 401 })
    }

    const valid = await bcrypt.compare(password, user.password_hash)
    if (!valid) {
      return NextResponse.json({ error: "Gecersiz e-posta veya sifre" }, { status: 401 })
    }

    const cookieStore = await cookies()
    cookieStore.set("session_token", String(user.id), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
    })

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.full_name,
        email: user.email,
        role: user.role,
      },
    })
  } catch {
    return NextResponse.json({ error: "Sunucu hatasi" }, { status: 500 })
  }
}
