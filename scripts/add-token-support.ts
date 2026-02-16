import Database from "better-sqlite3"
import path from "path"

const dbPath = path.join(process.cwd(), "social-media-dashboard.db")
const db = new Database(dbPath)

function main() {
    console.log("Adding token columns to social_accounts table...")

    try {
        // Check if columns exist first to avoid errors
        const tableInfo = db.pragma("table_info(social_accounts)") as any[]
        const hasAccessToken = tableInfo.some(col => col.name === "access_token")

        if (!hasAccessToken) {
            db.exec(`ALTER TABLE social_accounts ADD COLUMN access_token TEXT;`)
            db.exec(`ALTER TABLE social_accounts ADD COLUMN token_expires_at DATETIME;`)
            console.log("✅ access_token and token_expires_at columns added.")
        } else {
            console.log("ℹ️ Columns already exist.")
        }
    } catch (e) {
        console.error("❌ Error altering table:", e)
        process.exit(1)
    }
}

main()
