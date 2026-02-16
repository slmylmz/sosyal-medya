import { NextResponse } from "next/server"
import { sql } from "@/lib/db"
import { getSession } from "@/lib/auth"
import bcrypt from "bcryptjs"

export async function GET() {
  const session = await getSession()
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Yetkisiz" }, { status: 401 })
  }

  const users = await sql`
    SELECT u.id, u.full_name as name, u.email, u.role, u.company_name as company, u.phone, u.created_at,
      (SELECT COUNT(*) FROM social_accounts sa WHERE sa.user_id = u.id) as account_count,
      (SELECT COUNT(*) FROM requests r WHERE r.user_id = u.id) as request_count
    FROM users u
    ORDER BY u.created_at DESC
  `

  return NextResponse.json({ users })
}

export async function POST(request: Request) {
  const session = await getSession()
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Yetkisiz" }, { status: 401 })
  }

  try {
    const { name, email, password, role, company, phone } = await request.json()

    if (!name || !email || !password) {
      return NextResponse.json({ error: "Ad, e-posta ve sifre gereklidir" }, { status: 400 })
    }

    const existing = await sql`SELECT id FROM users WHERE email = ${email}`
    if (existing.length > 0) {
      return NextResponse.json({ error: "Bu e-posta zaten kayitli" }, { status: 409 })
    }

    const passwordHash = await bcrypt.hash(password, 12)

    const rows = await sql`
      INSERT INTO users (full_name, email, password_hash, role, company_name, phone)
      VALUES (${name}, ${email}, ${passwordHash}, ${role || "customer"}, ${company || null}, ${phone || null})
      RETURNING id, full_name as name, email, role, company_name as company, phone, created_at
    `

    return NextResponse.json({ user: rows[0] })
  } catch {
    return NextResponse.json({ error: "Sunucu hatasi" }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  const session = await getSession()
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Yetkisiz" }, { status: 401 })
  }

  try {
    const { id, name, email, role, company, phone, password } = await request.json()

    if (password) {
      const passwordHash = await bcrypt.hash(password, 12)
      await sql`UPDATE users SET password_hash = ${passwordHash} WHERE id = ${id}`
    }

    const rows = await sql`
      UPDATE users SET full_name = ${name}, email = ${email}, role = ${role}, 
        company_name = ${company || null}, phone = ${phone || null}
      WHERE id = ${id}
      RETURNING id, full_name as name, email, role, company_name as company, phone, created_at
    `

    return NextResponse.json({ user: rows[0] })
  } catch {
    return NextResponse.json({ error: "Sunucu hatasi" }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  const session = await getSession()
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Yetkisiz" }, { status: 401 })
  }

  const url = new URL(request.url)
  const id = url.searchParams.get("id")

  if (!id) {
    return NextResponse.json({ error: "ID gereklidir" }, { status: 400 })
  }

  if (Number(id) === session.id) {
    return NextResponse.json({ error: "Kendi hesabinizi silemezsiniz" }, { status: 400 })
  }

  await sql`DELETE FROM content_plans WHERE user_id = ${id}`
  await sql`DELETE FROM requests WHERE user_id = ${id}`
  await sql`DELETE FROM social_stats_history WHERE social_account_id IN (SELECT id FROM social_accounts WHERE user_id = ${id})`
  await sql`DELETE FROM social_accounts WHERE user_id = ${id}`
  await sql`DELETE FROM users WHERE id = ${id}`

  return NextResponse.json({ success: true })
}
