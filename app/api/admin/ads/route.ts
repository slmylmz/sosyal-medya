import { NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import { sql } from "@/lib/db"
import { syncAdSpend } from "@/lib/services/ads"

export async function GET(request: NextRequest) {
    const session = await getSession()
    if (!session || session.role !== "admin") {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const userId = searchParams.get("userId")
    const startDate = searchParams.get("startDate")
    const endDate = searchParams.get("endDate")

    try {
        let query = `
            SELECT 
                ads.*,
                u.name as user_name,
                u.company_name
            FROM ad_spends ads
            JOIN users u ON ads.user_id = u.id
            WHERE 1=1
        `
        const params: any[] = []

        if (userId && userId !== "all") {
            query += ` AND ads.user_id = ?`
            params.push(userId)
        }

        if (startDate) {
            query += ` AND ads.date >= ?`
            params.push(startDate)
        }

        if (endDate) {
            query += ` AND ads.date <= ?`
            params.push(endDate)
        }

        query += ` ORDER BY ads.date DESC, ads.amount DESC`

        const ads = await sql(query as any, ...params)
        return NextResponse.json({ ads })
    } catch (error) {
        console.error("Error fetching ad spends:", error)
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
    }
}

export async function POST(request: NextRequest) {
    const session = await getSession()
    if (!session || session.role !== "admin") {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    try {
        const { userId } = await request.json()

        if (!userId) {
            return NextResponse.json({ error: "User ID required" }, { status: 400 })
        }

        const data = await syncAdSpend(Number(userId))
        return NextResponse.json({ success: true, count: data.length })
    } catch (error) {
        console.error("Error syncing ads:", error)
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
    }
}
