import { NextRequest, NextResponse } from "next/server"
import { socialAuthService } from "@/lib/services/social-auth"
import { getSession } from "@/lib/auth"
import { sql } from "@/lib/db"

export async function GET(
    request: NextRequest,
    context: { params: Promise<{ platform: string }> }
) {
    const session = await getSession()
    if (!session) {
        return NextResponse.redirect(new URL("/login", request.url))
    }

    const params = await context.params
    const { platform } = params

    const searchParams = request.nextUrl.searchParams
    const code = searchParams.get("code")
    const error = searchParams.get("error")

    if (error) {
        return NextResponse.redirect(new URL(`/dashboard/accounts?error=${error}`, request.url))
    }

    if (!code) {
        return NextResponse.redirect(new URL("/dashboard/accounts?error=no_code", request.url))
    }

    try {
        // Exchange code for token
        const tokenData = await socialAuthService.exchangeCodeForToken(platform, code)

        // Fetch user profile from provider
        // Note: getUserProfile returns { id, username, ... }
        // We'll use this to populate/update social_accounts table
        // For real implementation we'd need to map this data carefully per platform
        // For now, allow failing gracefully if profile fetch fails
        let profile = { id: "unknown", username: "connected_user" }
        try {
            // We need to pass the access token. 
            // Depending on provider, it might be in tokenData.access_token
            if (tokenData.access_token) {
                // profile = await socialAuthService.getUserProfile(platform, tokenData.access_token)
            }
        } catch (e) {
            console.error("Failed to fetch profile", e)
        }

        // Save to DB
        // Check if account exists
        const existing = await sql`
            SELECT id FROM social_accounts 
            WHERE user_id = ${session.id} AND platform = ${platform} AND (social_id = ${profile.id} OR social_id IS NULL)
        `

        if ((existing as any[]).length > 0) {
            await sql`
                UPDATE social_accounts SET 
                    access_token = ${tokenData.access_token},
                    refresh_token = ${tokenData.refresh_token || null},
                    token_expires_at = datetime('now', '+' || ${tokenData.expires_in || 3600} || ' seconds'),
                    updated_at = CURRENT_TIMESTAMP
                WHERE id = ${(existing as any[])[0].id}
            `
        } else {
            // New connection
            // We might not have username if profile fetch failed, so use placeholder or prompt user
            await sql`
                INSERT INTO social_accounts (
                    user_id, platform, username, social_id, 
                    access_token, refresh_token, token_expires_at, 
                    is_active
                ) VALUES (
                    ${session.id}, ${platform}, ${profile.username}, ${profile.id},
                    ${tokenData.access_token}, ${tokenData.refresh_token || null}, datetime('now', '+' || ${tokenData.expires_in || 3600} || ' seconds'),
                    1
                )
            `
        }

        return NextResponse.redirect(new URL("/dashboard/accounts?success=true", request.url))

    } catch (error: any) {
        console.error("Callback error:", error)
        return NextResponse.redirect(new URL(`/dashboard/accounts?error=${encodeURIComponent(error.message)}`, request.url))
    }
}
