import Database from "better-sqlite3"
import path from "path"

const dbPath = path.join(process.cwd(), "social-media-dashboard.db")
const db = new Database(dbPath)

function main() {
    console.log("Creating new tables: meetings, messages, subscription_plans, user_subscriptions...")

    try {
        // 1. Meetings table
        db.exec(`
            CREATE TABLE IF NOT EXISTS meetings (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
                title TEXT NOT NULL,
                description TEXT,
                meeting_date DATETIME NOT NULL,
                duration INTEGER DEFAULT 30,
                status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'completed')),
                admin_notes TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
            );
        `)
        db.exec(`CREATE INDEX IF NOT EXISTS idx_meetings_user_id ON meetings(user_id);`)
        db.exec(`CREATE INDEX IF NOT EXISTS idx_meetings_status ON meetings(status);`)
        db.exec(`CREATE INDEX IF NOT EXISTS idx_meetings_date ON meetings(meeting_date);`)
        console.log("  ✅ meetings table created")

        // 2. Messages table
        db.exec(`
            CREATE TABLE IF NOT EXISTS messages (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                sender_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
                receiver_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
                content TEXT NOT NULL,
                is_read INTEGER DEFAULT 0,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            );
        `)
        db.exec(`CREATE INDEX IF NOT EXISTS idx_messages_sender ON messages(sender_id);`)
        db.exec(`CREATE INDEX IF NOT EXISTS idx_messages_receiver ON messages(receiver_id);`)
        console.log("  ✅ messages table created")

        // 3. Subscription Plans table (4 fixed plans)
        db.exec(`
            CREATE TABLE IF NOT EXISTS subscription_plans (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL UNIQUE,
                description TEXT,
                monthly_shoots INTEGER DEFAULT 0,
                monthly_posts INTEGER DEFAULT 0,
                monthly_stories INTEGER DEFAULT 0,
                price REAL DEFAULT 0,
                currency TEXT DEFAULT 'TRY',
                is_active INTEGER DEFAULT 1,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            );
        `)
        console.log("  ✅ subscription_plans table created")

        // Insert default 4 plans
        const insertPlan = db.prepare(`
            INSERT OR IGNORE INTO subscription_plans (name, description, monthly_shoots, monthly_posts, monthly_stories, price)
            VALUES (@name, @description, @monthly_shoots, @monthly_posts, @monthly_stories, @price)
        `)

        const plans = [
            { name: "Starter", description: "Küçük işletmeler için başlangıç paketi", monthly_shoots: 2, monthly_posts: 8, monthly_stories: 16, price: 5000 },
            { name: "Growth", description: "Büyüyen markalar için ideal paket", monthly_shoots: 4, monthly_posts: 16, monthly_stories: 30, price: 10000 },
            { name: "Professional", description: "Profesyonel içerik üretimi paketi", monthly_shoots: 8, monthly_posts: 30, monthly_stories: 60, price: 20000 },
            { name: "Enterprise", description: "Kurumsal markalar için özel paket", monthly_shoots: 16, monthly_posts: 60, monthly_stories: 120, price: 40000 },
        ]

        const insertMany = db.transaction((data: typeof plans) => {
            for (const plan of data) {
                insertPlan.run(plan)
            }
        })
        insertMany(plans)
        console.log("  ✅ Default 4 plans inserted")

        // 4. User Subscriptions table
        db.exec(`
            CREATE TABLE IF NOT EXISTS user_subscriptions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
                plan_id INTEGER REFERENCES subscription_plans(id) ON DELETE SET NULL,
                start_date DATE NOT NULL,
                end_date DATE,
                shoots_used INTEGER DEFAULT 0,
                posts_used INTEGER DEFAULT 0,
                stories_used INTEGER DEFAULT 0,
                payment_status TEXT DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'overdue', 'cancelled')),
                payment_due_date DATE,
                is_active INTEGER DEFAULT 1,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
            );
        `)
        db.exec(`CREATE INDEX IF NOT EXISTS idx_user_subs_user_id ON user_subscriptions(user_id);`)
        db.exec(`CREATE INDEX IF NOT EXISTS idx_user_subs_plan_id ON user_subscriptions(plan_id);`)
        console.log("  ✅ user_subscriptions table created")

        console.log("\n✅ All tables created successfully!")
    } catch (e) {
        console.error("❌ Error:", e)
        process.exit(1)
    }
}

main()
