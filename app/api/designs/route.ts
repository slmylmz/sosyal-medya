import { NextResponse } from "next/server"
import { sql } from "@/lib/db"
import { getSession } from "@/lib/auth"

export async function GET(request: Request) {
    const session = await getSession()
    if (!session) {
        return NextResponse.json({ error: "Yetkisiz" }, { status: 401 })
    }

    const url = new URL(request.url)
    const id = url.searchParams.get("id")

    if (id) {
        const designs = await sql`
      SELECT d.*, u.full_name as user_name, u.email as user_email
      FROM designs d
      LEFT JOIN users u ON d.user_id = u.id
      WHERE d.id = ${id}
    `
        if (designs.length === 0) {
            return NextResponse.json({ error: "Tasarım bulunamadı" }, { status: 404 })
        }

        // Check permission
        if (session.role !== "admin" && designs[0].user_id !== session.id) {
            return NextResponse.json({ error: "Yetkisiz" }, { status: 403 })
        }

        return NextResponse.json({ design: designs[0] })
    }

    // List views
    let designs;
    if (session.role === "admin") {
        designs = await sql`
        SELECT d.*, u.full_name as user_name 
        FROM designs d
        LEFT JOIN users u ON d.user_id = u.id
        ORDER BY d.created_at DESC
      `
    } else {
        designs = await sql`
        SELECT * FROM designs 
        WHERE user_id = ${session.id}
        ORDER BY created_at DESC
      `
    }

    return NextResponse.json({ designs })
}

export async function POST(request: Request) {
    const session = await getSession()
    if (!session || session.role !== "admin") {
        return NextResponse.json({ error: "Yetkisiz" }, { status: 401 })
    }

    try {
        const { user_id, title, description, image_url } = await request.json()

        if (!user_id || !title || !image_url) {
            return NextResponse.json({ error: "Kullanıcı, başlık ve görsel URL gereklidir" }, { status: 400 })
        }

        const rows = await sql`
      INSERT INTO designs (user_id, title, description, image_url, status)
      VALUES (${user_id}, ${title}, ${description || null}, ${image_url}, 'pending')
      RETURNING *
    `

        return NextResponse.json({ design: rows[0] })
    } catch (e) {
        console.error("POST /api/designs error:", e)
        return NextResponse.json({ error: "Sunucu hatası" }, { status: 500 })
    }
}

export async function PUT(request: Request) {
    const session = await getSession()
    if (!session) {
        return NextResponse.json({ error: "Yetkisiz" }, { status: 401 })
    }

    try {
        const { id, status, admin_notes, user_notes, title, description, image_url } = await request.json()

        const design = await sql`SELECT * FROM designs WHERE id = ${id}`
        if (!design[0]) {
            return NextResponse.json({ error: "Tasarım bulunamadı" }, { status: 404 })
        }

        // Permission check and update logic
        let rows;

        if (session.role === "admin") {
            // Admin can update everything
            rows = await sql`
            UPDATE designs 
            SET status = ${status || design[0].status}, 
                title = ${title || design[0].title},
                description = ${description !== undefined ? description : design[0].description},
                image_url = ${image_url || design[0].image_url},
                admin_notes = ${admin_notes !== undefined ? admin_notes : design[0].admin_notes},
                updated_at = CURRENT_TIMESTAMP
            WHERE id = ${id}
            RETURNING *
        `
        } else {
            // User can only verify owner and set specific statuses
            if (design[0].user_id !== session.id) {
                return NextResponse.json({ error: "Yetkisiz" }, { status: 403 })
            }

            if (status && !['approved', 'revision_requested'].includes(status)) {
                return NextResponse.json({ error: "Geçersiz durum" }, { status: 400 })
            }

            rows = await sql`
            UPDATE designs 
            SET status = ${status || design[0].status}, 
                user_notes = ${user_notes !== undefined ? user_notes : design[0].user_notes},
                updated_at = CURRENT_TIMESTAMP
            WHERE id = ${id}
            RETURNING *
        `
        }

        return NextResponse.json({ design: rows[0] })
    } catch (e) {
        console.error("PUT /api/designs error:", e)
        return NextResponse.json({ error: "Sunucu hatası" }, { status: 500 })
    }
}
