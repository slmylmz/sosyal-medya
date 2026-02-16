import { NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import { sql } from "@/lib/db"

export async function GET() {
    const session = await getSession()
    if (!session || session.role !== "admin") {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    try {
        const settings = await sql`SELECT key, value FROM system_settings`
        const settingsMap: Record<string, string> = {}

        settings.forEach((s: any) => {
            // Mask secrets for security
            if (s.key.includes("_secret") && s.value) {
                settingsMap[s.key] = "********"
            } else {
                settingsMap[s.key] = s.value
            }
        })

        return NextResponse.json(settingsMap)
    } catch (error) {
        console.error("Error fetching settings:", error)
        return NextResponse.json({ error: "Ayarlar yuklenemedi" }, { status: 500 })
    }
}

export async function POST(req: Request) {
    const session = await getSession()
    if (!session || session.role !== "admin") {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    try {
        const body = await req.json()
        const updates = Object.entries(body)

        for (const [key, value] of updates) {
            // Skip if value is masked, meaning it hasn't changed
            if (value === "********") continue

            // Upsert logic for SQLite
            await sql`
            INSERT INTO system_settings (key, value, updated_at) 
            VALUES (${key}, ${String(value)}, CURRENT_TIMESTAMP)
            ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = CURRENT_TIMESTAMP
        `
        }

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error("Error saving settings:", error)
        return NextResponse.json({ error: "Ayarlar kaydedilemedi" }, { status: 500 })
    }
}
