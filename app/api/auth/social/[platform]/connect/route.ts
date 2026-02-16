import { NextRequest, NextResponse } from "next/server"
import { socialAuthService } from "@/lib/services/social-auth"
import { getSession } from "@/lib/auth"

export async function GET(
    request: NextRequest,
    context: { params: Promise<{ platform: string }> } // Correct type for dynamic params
) {
    const session = await getSession()
    if (!session) {
        return NextResponse.redirect(new URL("/login", request.url))
    }

    // Access params correctly - await the promise
    const params = await context.params
    const { platform } = params

    if (!platform) {
        return NextResponse.json({ error: "Platform required" }, { status: 400 })
    }

    try {
        const url = await socialAuthService.getAuthorizationUrl(platform)
        return NextResponse.redirect(url)
    } catch (error: any) {
        console.error("Social auth error:", error)
        return NextResponse.json({ error: error.message || "Failed to initiate auth" }, { status: 500 })
    }
}
