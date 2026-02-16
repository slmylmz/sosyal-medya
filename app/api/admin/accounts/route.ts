import { NextResponse } from "next/server"
import { sql } from "@/lib/db"
import { getSession } from "@/lib/auth"

export async function GET() {
  const session = await getSession()
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Yetkisiz" }, { status: 401 })
  }

  const accounts = await sql`
    SELECT sa.*, u.full_name as user_name, u.email as user_email
    FROM social_accounts sa
    LEFT JOIN users u ON sa.user_id = u.id
    ORDER BY sa.followers_count DESC
  `

  return NextResponse.json({ accounts })
}
