import Database from "better-sqlite3"
import path from "path"

const dbPath = path.join(process.cwd(), "social-media-dashboard.db")
const db = new Database(dbPath)

function main() {
    console.log("Creating ad_spends table...")

    try {
        db.exec(`
            CREATE TABLE IF NOT EXISTS ad_spends (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
                platform TEXT NOT NULL CHECK (platform IN ('facebook', 'google', 'instagram', 'tiktok', 'linkedin')),
                campaign_name TEXT,
                amount REAL DEFAULT 0,
                currency TEXT DEFAULT 'TRY',
                impressions INTEGER DEFAULT 0,
                clicks INTEGER DEFAULT 0,
                date DATE NOT NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                UNIQUE(user_id, platform, campaign_name, date)
            );
        `)

        db.exec(`CREATE INDEX IF NOT EXISTS idx_ad_spends_user_id ON ad_spends(user_id);`)
        db.exec(`CREATE INDEX IF NOT EXISTS idx_ad_spends_date ON ad_spends(date);`)

        console.log("✅ ad_spends table created successfully")
    } catch (e) {
        console.error("❌ Error creating table:", e)
        process.exit(1)
    }
}

main()
