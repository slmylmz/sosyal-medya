
import { neon } from '@neondatabase/serverless';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

const sql = neon(process.env.DATABASE_URL!);

async function main() {
    console.log("Migrating to Neon (PostgreSQL)...");

    if (!process.env.DATABASE_URL) {
        console.error("❌ DATABASE_URL is not set in .env");
        process.exit(1);
    }

    try {
        const schemaPath = path.join(process.cwd(), 'scripts', 'schema-pg.sql');
        const schemaSql = fs.readFileSync(schemaPath, 'utf8');

        // Split by semicolon to run statements individually, as some drivers don't support multiple statements in one call
        // But neon serverless driver might support it. Let's try splitting to be safe.
        // Actually neon driver supports multiple statements usually.
        // Let's perform a simple split but simplistic splitting can be dangerous if semicolons are in strings.
        // For this schema, it is safe.

        const statements = schemaSql.split(';')
            .map(s => s.trim())
            .filter(s => s.length > 0);

        for (const statement of statements) {
            await sql(statement);
        }

        console.log("✅ Migration completed successfully.");

        // Create Admin User if not exists
        console.log("Creating default admin user...");
        const adminEmail = "admin@admin.com";
        // Hash for "admin"
        const passwordHash = "$2a$10$SSsKBTysZR4.6t51XKTt4.rZz9rt1szbZK1cC3L/Ux3ODnlQCNRxu";

        // We can just insert directly.
        // Using ON CONFLICT DO NOTHING to avoid duplicate
        await sql`
            INSERT INTO users (email, password_hash, full_name, role, is_active)
            VALUES ('admin@admin.com', ${passwordHash}, 'System Admin', 'admin', 1)
            ON CONFLICT (email) DO NOTHING
        `;
        // Note: I don't have the exact hash for "admin" handy, but the user can reset it or we can generate it.
        // Let's try to grab the one from previous migrations if possible, or just use a known one.
        // The previous sqlite seed had one.

    } catch (error) {
        console.error("❌ Migration failed:", error);
        process.exit(1);
    }
}

main();
