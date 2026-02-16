import { NextResponse } from "next/server"
import { sql } from "@/lib/db"
import { getSession } from "@/lib/auth"

export async function GET(request: Request) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Yetkisiz" }, { status: 401 })
  }

  const url = new URL(request.url)
  const userId = url.searchParams.get("user_id")

  const targetUserId = session.role === "admin" && userId ? userId : session.id

  const accounts = await sql`
    SELECT * FROM social_accounts 
    WHERE user_id = ${targetUserId}
    ORDER BY platform ASC
  `

  return NextResponse.json({ accounts })
}

export async function POST(request: Request) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Yetkisiz" }, { status: 401 })
  }

  try {
    const { platform, username, followers, following, posts, engagement_rate, user_id, access_token, token_expires_at } = await request.json()

    if (!platform || !username) {
      return NextResponse.json({ error: "Platform ve kullanici adi gereklidir" }, { status: 400 })
    }

    const targetUserId = session.role === "admin" && user_id ? user_id : session.id

    const rows = await sql`
      INSERT INTO social_accounts (user_id, platform, username, followers_count, following_count, posts_count, engagement_rate, access_token, token_expires_at)
      VALUES (${targetUserId}, ${platform}, ${username}, ${followers || 0}, ${following || 0}, ${posts || 0}, ${engagement_rate || 0}, ${access_token}, ${token_expires_at})
      RETURNING *
    `

    return NextResponse.json({ account: rows[0] })
  } catch {
    return NextResponse.json({ error: "Sunucu hatasi" }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Yetkisiz" }, { status: 401 })
  }

  try {
    const { id, followers, following, posts, engagement_rate } = await request.json()

    const account = await sql`SELECT * FROM social_accounts WHERE id = ${id}`
    if (!account[0]) {
      return NextResponse.json({ error: "Hesap bulunamadi" }, { status: 404 })
    }

    if (session.role !== "admin" && account[0].user_id !== session.id) {
      return NextResponse.json({ error: "Yetkisiz" }, { status: 403 })
    }

    const rows = await sql`
      UPDATE social_accounts 
      SET followers_count = ${followers}, following_count = ${following}, posts_count = ${posts}, 
          engagement_rate = ${engagement_rate}, updated_at = CURRENT_TIMESTAMP
      WHERE id = ${id}
      RETURNING *
    `

    await sql`
      INSERT INTO social_stats_history (social_account_id, followers_count, following_count, posts_count, engagement_rate)
      VALUES (${id}, ${followers}, ${following}, ${posts}, ${engagement_rate})
    `

    return NextResponse.json({ account: rows[0] })
  } catch {
    return NextResponse.json({ error: "Sunucu hatasi" }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Yetkisiz" }, { status: 401 })
  }

  const url = new URL(request.url)
  const id = url.searchParams.get("id")

  if (!id) {
    return NextResponse.json({ error: "ID gereklidir" }, { status: 400 })
  }

  const account = await sql`SELECT * FROM social_accounts WHERE id = ${id}`
  if (!account[0]) {
    return NextResponse.json({ error: "Hesap bulunamadi" }, { status: 404 })
  }

  if (session.role !== "admin" && account[0].user_id !== session.id) {
    return NextResponse.json({ error: "Yetkisiz" }, { status: 403 })
  }

  await sql`DELETE FROM social_stats_history WHERE social_account_id = ${id}`
  await sql`DELETE FROM social_accounts WHERE id = ${id}`

  return NextResponse.json({ success: true })
}
