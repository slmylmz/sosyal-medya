import { NextResponse } from "next/server"
import { sql } from "@/lib/db"
import { getSession } from "@/lib/auth"

// Map request types to subscription quota fields
const QUOTA_MAP: Record<string, string> = {
  shoot: "shoots",     // Cekim hakki
  post: "posts",       // Gonderi hakki
  story: "stories",    // Hikaye hakki
  reel: "stories",     // Reel -> hikaye hakkindan duser
}

export async function GET(request: Request) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Yetkisiz" }, { status: 401 })
  }

  const url = new URL(request.url)
  const userId = url.searchParams.get("user_id")

  if (session.role === "admin") {
    if (userId) {
      const requests = await sql`
                SELECT r.*, u.full_name as user_name, u.email as user_email 
                FROM requests r LEFT JOIN users u ON r.user_id = u.id
                WHERE r.user_id = ${userId}
                ORDER BY r.created_at DESC
            `
      return NextResponse.json({ requests })
    }
    const requests = await sql`
            SELECT r.*, u.full_name as user_name, u.email as user_email 
            FROM requests r LEFT JOIN users u ON r.user_id = u.id
            ORDER BY r.created_at DESC
        `
    return NextResponse.json({ requests })
  }

  const requests = await sql`
        SELECT * FROM requests WHERE user_id = ${session.id} ORDER BY created_at DESC
    `
  return NextResponse.json({ requests })
}

export async function POST(request: Request) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Yetkisiz" }, { status: 401 })
  }

  try {
    const { type, title, description, platform } = await request.json()

    if (!type || !title || !description) {
      return NextResponse.json({ error: "Tur, baslik ve aciklama gereklidir" }, { status: 400 })
    }

    // Check quota before creating request (for quota-consuming types)
    const quotaField = QUOTA_MAP[type]
    if (quotaField) {
      try {
        const subs = await sql`
                SELECT us.*, sp.monthly_shoots, sp.monthly_posts, sp.monthly_stories
                FROM user_subscriptions us 
                JOIN subscription_plans sp ON us.plan_id = sp.id
                WHERE us.user_id = ${session.id} AND us.is_active = 1
                ORDER BY us.created_at DESC LIMIT 1
            `
        const sub = subs[0] as any

        if (!sub) {
          return NextResponse.json({ error: "Aktif abonelik planiniz bulunmuyor. Yoneticinize basvurun." }, { status: 400 })
        }

        if (quotaField === "shoots" && sub.shoots_used >= sub.monthly_shoots) {
          return NextResponse.json({ error: "Aylik cekim hakkiniz dolmustur. Yoneticinize basvurun." }, { status: 400 })
        } else if (quotaField === "posts" && sub.posts_used >= sub.monthly_posts) {
          return NextResponse.json({ error: "Aylik gonderi hakkiniz dolmustur. Yoneticinize basvurun." }, { status: 400 })
        } else if (quotaField === "stories" && sub.stories_used >= sub.monthly_stories) {
          return NextResponse.json({ error: "Aylik hikaye hakkiniz dolmustur. Yoneticinize basvurun." }, { status: 400 })
        }
      } catch (quotaError) {
        console.error("Quota check error (continuing anyway):", quotaError)
        // Let the request through if quota check fails
      }
    }

    const rows = await sql`
            INSERT INTO requests (user_id, type, title, description, platform, status)
            VALUES (${session.id}, ${type}, ${title}, ${description}, ${platform || null}, 'pending')
            RETURNING *
        `

    return NextResponse.json({ request: rows[0] })
  } catch (error: any) {
    console.error("Request creation error:", error)
    return NextResponse.json({ error: error?.message || "Sunucu hatasi" }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Yetkisiz" }, { status: 401 })
  }

  try {
    const { id, status, admin_notes } = await request.json()

    if (session.role !== "admin") {
      return NextResponse.json({ error: "Yetkisiz" }, { status: 403 })
    }

    // Get the request first to check type and user
    const existingReqs = await sql`SELECT * FROM requests WHERE id = ${id}`
    const existingReq = existingReqs[0] as any
    if (!existingReq) {
      return NextResponse.json({ error: "Talep bulunamadi" }, { status: 404 })
    }

    // If marking as completed, consume the quota
    if (status === "completed" && existingReq.status !== "completed") {
      const quotaType = QUOTA_MAP[existingReq.type]
      if (quotaType) {
        const subs = await sql`
                    SELECT * FROM user_subscriptions 
                    WHERE user_id = ${existingReq.user_id} AND is_active = 1
                    ORDER BY created_at DESC LIMIT 1
                `
        const sub = subs[0] as any

        if (sub) {
          if (quotaType === "shoots") {
            await sql`UPDATE user_subscriptions SET shoots_used = shoots_used + 1, updated_at = CURRENT_TIMESTAMP WHERE id = ${sub.id}`
          } else if (quotaType === "posts") {
            await sql`UPDATE user_subscriptions SET posts_used = posts_used + 1, updated_at = CURRENT_TIMESTAMP WHERE id = ${sub.id}`
          } else if (quotaType === "stories") {
            await sql`UPDATE user_subscriptions SET stories_used = stories_used + 1, updated_at = CURRENT_TIMESTAMP WHERE id = ${sub.id}`
          }
        }
      }
    }

    const rows = await sql`
            UPDATE requests SET status = ${status}, admin_notes = ${admin_notes || null}, updated_at = CURRENT_TIMESTAMP
            WHERE id = ${id}
            RETURNING *
        `

    return NextResponse.json({ request: rows[0] })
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

  const req = await sql`SELECT * FROM requests WHERE id = ${id}`
  if (!req[0]) {
    return NextResponse.json({ error: "Talep bulunamadi" }, { status: 404 })
  }

  if (session.role !== "admin" && (req[0] as any).user_id !== session.id) {
    return NextResponse.json({ error: "Yetkisiz" }, { status: 403 })
  }

  await sql`DELETE FROM requests WHERE id = ${id}`
  return NextResponse.json({ success: true })
}
