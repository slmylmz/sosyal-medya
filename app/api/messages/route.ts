import { NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import { sql } from "@/lib/db"

export async function GET(request: NextRequest) {
    const session = await getSession()
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const { searchParams } = new URL(request.url)
    const otherUserId = searchParams.get("userId")

    try {
        let messages
        if (session.role === "admin" && otherUserId) {
            // Admin viewing conversation with a specific user
            messages = await sql`
                SELECT m.*, 
                    s.full_name as sender_name, s.role as sender_role,
                    r.full_name as receiver_name
                FROM messages m 
                JOIN users s ON m.sender_id = s.id
                JOIN users r ON m.receiver_id = r.id
                WHERE (m.sender_id = ${session.id} AND m.receiver_id = ${otherUserId})
                   OR (m.sender_id = ${otherUserId} AND m.receiver_id = ${session.id})
                ORDER BY m.created_at ASC
            `
            // Mark as read
            await sql`
                UPDATE messages SET is_read = 1 
                WHERE sender_id = ${otherUserId} AND receiver_id = ${session.id} AND is_read = 0
            `
        } else if (session.role === "admin") {
            // Admin: get list of users who have sent messages (conversation list)
            messages = await sql`
                SELECT DISTINCT u.id as user_id, u.full_name, u.company_name, u.email,
                    (SELECT COUNT(*) FROM messages WHERE sender_id = u.id AND receiver_id = ${session.id} AND is_read = 0) as unread_count,
                    (SELECT content FROM messages WHERE (sender_id = u.id AND receiver_id = ${session.id}) OR (sender_id = ${session.id} AND receiver_id = u.id) ORDER BY created_at DESC LIMIT 1) as last_message,
                    (SELECT created_at FROM messages WHERE (sender_id = u.id AND receiver_id = ${session.id}) OR (sender_id = ${session.id} AND receiver_id = u.id) ORDER BY created_at DESC LIMIT 1) as last_message_at
                FROM users u
                WHERE u.role = 'customer' AND (
                    EXISTS (SELECT 1 FROM messages WHERE sender_id = u.id AND receiver_id = ${session.id})
                    OR EXISTS (SELECT 1 FROM messages WHERE sender_id = ${session.id} AND receiver_id = u.id)
                )
                ORDER BY last_message_at DESC
            `
        } else {
            // Customer: find admin and get conversation
            const admins = await sql`SELECT id FROM users WHERE role = 'admin' LIMIT 1`
            const adminId = admins[0]?.id
            if (!adminId) return NextResponse.json({ messages: [] })

            messages = await sql`
                SELECT m.*, 
                    s.full_name as sender_name, s.role as sender_role,
                    r.full_name as receiver_name
                FROM messages m 
                JOIN users s ON m.sender_id = s.id
                JOIN users r ON m.receiver_id = r.id
                WHERE (m.sender_id = ${session.id} AND m.receiver_id = ${adminId})
                   OR (m.sender_id = ${adminId} AND m.receiver_id = ${session.id})
                ORDER BY m.created_at ASC
            `
            // Mark as read
            await sql`
                UPDATE messages SET is_read = 1 
                WHERE sender_id = ${adminId} AND receiver_id = ${session.id} AND is_read = 0
            `
        }

        return NextResponse.json({ messages })
    } catch (error) {
        console.error("Error fetching messages:", error)
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
    }
}

export async function POST(request: NextRequest) {
    const session = await getSession()
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    try {
        const { content, receiver_id } = await request.json()
        if (!content) return NextResponse.json({ error: "Mesaj gereklidir" }, { status: 400 })

        let targetReceiverId = receiver_id
        if (session.role !== "admin") {
            // Customer always sends to admin
            const admins = await sql`SELECT id FROM users WHERE role = 'admin' LIMIT 1`
            targetReceiverId = admins[0]?.id
            if (!targetReceiverId) return NextResponse.json({ error: "Admin bulunamadı" }, { status: 404 })
        }

        const rows = await sql`
            INSERT INTO messages (sender_id, receiver_id, content)
            VALUES (${session.id}, ${targetReceiverId}, ${content})
            RETURNING *
        `
        return NextResponse.json({ message: rows[0] })
    } catch (error) {
        console.error("Error sending message:", error)
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
    }
}
