import { NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import { sql } from "@/lib/db"

export async function GET(request: NextRequest) {
    const session = await getSession()
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const { searchParams } = new URL(request.url)
    const userId = searchParams.get("userId")

    try {
        let meetings
        if (session.role === "admin") {
            if (userId) {
                meetings = await sql`
                    SELECT m.*, u.full_name as user_name, u.company_name
                    FROM meetings m JOIN users u ON m.user_id = u.id
                    WHERE m.user_id = ${userId}
                    ORDER BY m.meeting_date DESC
                `
            } else {
                meetings = await sql`
                    SELECT m.*, u.full_name as user_name, u.company_name
                    FROM meetings m JOIN users u ON m.user_id = u.id
                    ORDER BY m.meeting_date DESC
                `
            }
        } else {
            meetings = await sql`
                SELECT * FROM meetings WHERE user_id = ${session.id} ORDER BY meeting_date DESC
            `
        }
        return NextResponse.json({ meetings })
    } catch (error) {
        console.error("Error fetching meetings:", error)
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
    }
}

export async function POST(request: NextRequest) {
    const session = await getSession()
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    try {
        const { title, description, meeting_date, duration } = await request.json()
        if (!title || !meeting_date) {
            return NextResponse.json({ error: "Başlık ve tarih gereklidir" }, { status: 400 })
        }

        const rows = await sql`
            INSERT INTO meetings (user_id, title, description, meeting_date, duration)
            VALUES (${session.id}, ${title}, ${description || ""}, ${meeting_date}, ${duration || 30})
            RETURNING *
        `
        return NextResponse.json({ meeting: rows[0] })
    } catch (error) {
        console.error("Error creating meeting:", error)
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
    }
}

export async function PUT(request: NextRequest) {
    const session = await getSession()
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    try {
        const { id, status, admin_notes } = await request.json()
        if (!id || !status) {
            return NextResponse.json({ error: "ID ve durum gereklidir" }, { status: 400 })
        }

        if (session.role !== "admin") {
            return NextResponse.json({ error: "Yetkisiz" }, { status: 403 })
        }

        const rows = await sql`
            UPDATE meetings SET status = ${status}, admin_notes = ${admin_notes || ""}, updated_at = CURRENT_TIMESTAMP
            WHERE id = ${id} RETURNING *
        `
        return NextResponse.json({ meeting: rows[0] })
    } catch (error) {
        console.error("Error updating meeting:", error)
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
    }
}
