import { NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import { sql } from "@/lib/db"

export async function GET(request: NextRequest) {
    const session = await getSession()
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    try {
        // Get all plans
        const plans = await sql`SELECT * FROM subscription_plans WHERE is_active = 1 ORDER BY price ASC`

        // If admin wants a specific user's subscription
        const { searchParams } = new URL(request.url)
        const userId = searchParams.get("userId")

        let subscription = null
        const targetUserId = session.role === "admin" && userId ? userId : session.id

        const subs = await sql`
            SELECT us.*, sp.name as plan_name, sp.monthly_shoots, sp.monthly_posts, sp.monthly_stories, sp.price, sp.currency
            FROM user_subscriptions us 
            JOIN subscription_plans sp ON us.plan_id = sp.id
            WHERE us.user_id = ${targetUserId} AND us.is_active = 1
            ORDER BY us.created_at DESC LIMIT 1
        `
        subscription = subs[0] || null

        // Get all users with subscriptions (for admin)
        let allSubscriptions = null
        if (session.role === "admin") {
            allSubscriptions = await sql`
                SELECT us.*, sp.name as plan_name, sp.price, sp.currency, u.full_name as user_name, u.email, u.company_name
                FROM user_subscriptions us
                JOIN subscription_plans sp ON us.plan_id = sp.id
                JOIN users u ON us.user_id = u.id
                WHERE us.is_active = 1
                ORDER BY us.created_at DESC
            `
        }

        return NextResponse.json({ plans, subscription, allSubscriptions })
    } catch (error) {
        console.error("Error:", error)
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
    }
}

export async function POST(request: NextRequest) {
    const session = await getSession()
    if (!session || session.role !== "admin") {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    try {
        const { user_id, plan_id } = await request.json()
        if (!user_id || !plan_id) {
            return NextResponse.json({ error: "Kullanıcı ve plan gereklidir" }, { status: 400 })
        }

        // Deactivate existing subscription
        await sql`
            UPDATE user_subscriptions SET is_active = 0, updated_at = CURRENT_TIMESTAMP
            WHERE user_id = ${user_id} AND is_active = 1
        `

        // Create new subscription
        const today = new Date().toISOString().split("T")[0]
        const paymentDue = new Date()
        paymentDue.setDate(paymentDue.getDate() + 30)
        const paymentDueStr = paymentDue.toISOString().split("T")[0]

        const endDate = new Date()
        endDate.setDate(endDate.getDate() + 30)
        const endDateStr = endDate.toISOString().split("T")[0]

        const rows = await sql`
            INSERT INTO user_subscriptions (user_id, plan_id, start_date, end_date, payment_due_date, payment_status)
            VALUES (${user_id}, ${plan_id}, ${today}, ${endDateStr}, ${paymentDueStr}, 'pending')
            RETURNING *
        `
        return NextResponse.json({ subscription: rows[0] })
    } catch (error) {
        console.error("Error:", error)
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
    }
}
