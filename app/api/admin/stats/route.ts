import { NextResponse } from "next/server"
import { sql } from "@/lib/db"
import { getSession } from "@/lib/auth"

export async function GET() {
  const session = await getSession()
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Yetkisiz" }, { status: 401 })
  }

  try {
    const [
      usersOverTime,
      requestsByType,
      requestsByStatus,
      accountsByPlatform,
      plansByStatus,
      plansByContentType,
      topAccountsByFollowers,
      monthlyRequests,
    ] = await Promise.all([
      sql`
        SELECT strftime('%Y-%m-%d', created_at) as date, COUNT(*) as count 
        FROM users WHERE role = 'customer' 
        GROUP BY 1
        ORDER BY date ASC
        LIMIT 30
      `,
      sql`
        SELECT type, COUNT(*) as count 
        FROM requests 
        GROUP BY type 
        ORDER BY count DESC
      `,
      sql`
        SELECT status, COUNT(*) as count 
        FROM requests 
        GROUP BY status
      `,
      sql`
        SELECT platform, COUNT(*) as count, SUM(followers_count) as total_followers 
        FROM social_accounts 
        GROUP BY platform 
        ORDER BY count DESC
      `,
      sql`
        SELECT status, COUNT(*) as count 
        FROM content_plans 
        GROUP BY status
      `,
      sql`
        SELECT content_type, COUNT(*) as count 
        FROM content_plans 
        GROUP BY content_type 
        ORDER BY count DESC
      `,
      sql`
        SELECT sa.platform, sa.username, sa.followers_count as followers, u.full_name as user_name
        FROM social_accounts sa
        LEFT JOIN users u ON sa.user_id = u.id
        ORDER BY sa.followers_count DESC
        LIMIT 10
      `,
      sql`
        SELECT strftime('%Y-%m', created_at) as month, COUNT(*) as count 
        FROM requests 
        GROUP BY 1
        ORDER BY month ASC
        LIMIT 12
      `,
    ])

    return NextResponse.json({
      usersOverTime,
      requestsByType,
      requestsByStatus,
      accountsByPlatform,
      plansByStatus,
      plansByContentType,
      topAccountsByFollowers,
      monthlyRequests,
    })
  } catch {
    return NextResponse.json({ error: "Sunucu hatasi" }, { status: 500 })
  }
}
