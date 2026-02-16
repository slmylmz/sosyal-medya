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

  if (session.role === "admin") {
    if (userId) {
      const plans = await sql`
        SELECT cp.*, sa.platform, sa.username 
        FROM content_plans cp
        LEFT JOIN social_accounts sa ON cp.social_account_id = sa.id
        WHERE cp.user_id = ${userId}
        ORDER BY cp.scheduled_at ASC
      `
      return NextResponse.json({ plans })
    }
    const plans = await sql`
      SELECT cp.*, sa.platform, sa.username, u.full_name as user_name
      FROM content_plans cp
      LEFT JOIN social_accounts sa ON cp.social_account_id = sa.id
      LEFT JOIN users u ON cp.user_id = u.id
      ORDER BY cp.scheduled_at ASC
    `
    return NextResponse.json({ plans })
  }

  const plans = await sql`
    SELECT cp.*, sa.platform, sa.username 
    FROM content_plans cp
    LEFT JOIN social_accounts sa ON cp.social_account_id = sa.id
    WHERE cp.user_id = ${session.id}
    ORDER BY cp.scheduled_at ASC
  `
  return NextResponse.json({ plans })
}

export async function POST(request: Request) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Yetkisiz" }, { status: 401 })
  }

  try {
    const { social_account_id, title, content_type, scheduled_at, description } = await request.json()

    if (!social_account_id || !title || !content_type || !scheduled_at) {
      return NextResponse.json({ error: "Zorunlu alanlar eksik" }, { status: 400 })
    }

    const rows = await sql`
      INSERT INTO content_plans (user_id, social_account_id, title, content_type, scheduled_at, description, status)
      VALUES (${session.id}, ${social_account_id}, ${title}, ${content_type}, ${scheduled_at}, ${description || null}, 'draft')
      RETURNING *
    `

    return NextResponse.json({ plan: rows[0] })
  } catch (e) {
    console.error("POST /api/content-plans error:", e)
    return NextResponse.json({ error: "Sunucu hatasi" }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Yetkisiz" }, { status: 401 })
  }

  try {
    const { id, status, title, content_type, scheduled_at, description } = await request.json()

    const plan = await sql`SELECT * FROM content_plans WHERE id = ${id}`
    if (!plan[0]) {
      return NextResponse.json({ error: "Plan bulunamadi" }, { status: 404 })
    }

    const existingPlan = plan[0] as any

    if (session.role !== "admin" && existingPlan.user_id !== session.id) {
      return NextResponse.json({ error: "Yetkisiz" }, { status: 403 })
    }

    // If transitioning to 'published', consume quota
    const newStatus = status || existingPlan.status
    const planContentType = content_type || existingPlan.content_type

    if (newStatus === "published" && existingPlan.status !== "published") {
      const subs = await sql`
        SELECT us.*, sp.monthly_posts, sp.monthly_stories
        FROM user_subscriptions us 
        JOIN subscription_plans sp ON us.plan_id = sp.id
        WHERE us.user_id = ${existingPlan.user_id} AND us.is_active = 1
        ORDER BY us.created_at DESC LIMIT 1
      `
      const sub = subs[0] as any

      if (sub) {
        if (planContentType === "story" || planContentType === "reel") {
          if (sub.stories_used >= sub.monthly_stories) {
            return NextResponse.json({ error: `Aylık hikaye hakkı dolmuştur (${sub.monthly_stories}/${sub.monthly_stories})` }, { status: 400 })
          }
          await sql`
            UPDATE user_subscriptions 
            SET stories_used = stories_used + 1, updated_at = CURRENT_TIMESTAMP
            WHERE id = ${sub.id}
          `
        } else {
          // post, tweet, article, video → posts quota
          if (sub.posts_used >= sub.monthly_posts) {
            return NextResponse.json({ error: `Aylık gönderi hakkı dolmuştur (${sub.monthly_posts}/${sub.monthly_posts})` }, { status: 400 })
          }
          await sql`
            UPDATE user_subscriptions 
            SET posts_used = posts_used + 1, updated_at = CURRENT_TIMESTAMP
            WHERE id = ${sub.id}
          `
        }
      }
    }

    const rows = await sql`
      UPDATE content_plans 
      SET status = ${newStatus}, title = ${title || existingPlan.title}, 
          content_type = ${planContentType},
          scheduled_at = ${scheduled_at || existingPlan.scheduled_at},
          description = ${description !== undefined ? description : existingPlan.description}
      WHERE id = ${id}
      RETURNING *
    `

    return NextResponse.json({ plan: rows[0] })
  } catch (e) {
    console.error("PUT /api/content-plans error:", e)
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

  const plan = await sql`SELECT * FROM content_plans WHERE id = ${id}`
  if (!plan[0]) {
    return NextResponse.json({ error: "Plan bulunamadi" }, { status: 404 })
  }

  if (session.role !== "admin" && plan[0].user_id !== session.id) {
    return NextResponse.json({ error: "Yetkisiz" }, { status: 403 })
  }

  await sql`DELETE FROM content_plans WHERE id = ${id}`
  return NextResponse.json({ success: true })
}
