import Database from 'better-sqlite3';
import { neon } from '@neondatabase/serverless';
import path from 'path';

// Check if we are using Neon/Postgres
const isPostgres = process.env.DATABASE_URL?.startsWith('postgres') || process.env.DATABASE_URL?.startsWith('neondb');

let db: any;
let sqlNeon: any;

if (!isPostgres) {
    // Use a local SQLite file
    const dbPath = path.join(process.cwd(), 'social-media-dashboard.db');
    db = new Database(dbPath);
    // Enable WAL mode for concurrency
    db.pragma('journal_mode = WAL');
} else {
    // Use Neon
    sqlNeon = neon(process.env.DATABASE_URL!);
}

export async function sql(strings: TemplateStringsArray, ...values: any[]) {
    // If using Neon, use their tag function directly but we need to match signatures.
    // However, our sql usage logic is slightly custom (we return rows or empty array).
    // Neon's `sql` function returns rows directly.

    if (isPostgres) {
        try {
            // Reconstruct the query for log/debug if needed, but neon takes template literal directly
            // BUT: neon() result is a function that takes template literal or string.
            // If we use it as a tag, it works.

            // To pass through the template literal to the neon driver:
            // return await sqlNeon(strings, ...values);

            // TypeScript might complain about types compatibility.
            // Let's invoke it:
            const result = await sqlNeon(strings, ...values);
            return result;
        } catch (error) {
            console.error('Neon SQL Error:', error);
            throw error;
        }
    }

    // SQLite implementation
    // Construct query replacing template values with ?
    let query = '';
    for (let i = 0; i < strings.length; i++) {
        query += strings[i];
        if (i < values.length) {
            query += '?';
        }
    }

    const trimmedQuery = query.trim();
    const lowerQuery = trimmedQuery.toLowerCase();

    try {
        const stmt = db.prepare(query);

        // If it's a SELECT or has RETURNING, we expect rows.
        if (lowerQuery.startsWith('select') || lowerQuery.includes('returning')) {
            const rows = stmt.all(...values);
            return rows;
        } else {
            const result = stmt.run(...values);
            // Simulate RETURNING for SQLite if we can?
            // SQLite support RETURNING since 3.35, better-sqlite3 supports it.
            // If 'returning' is in query, stmt.run() returns result object (changes, lastInsertRowid)
            // It does NOT return the rows. stmt.all() does.
            // So if query has RETURNING, we should use .all()
            // My check `lowerQuery.includes('returning')` above handles this by calling .all()

            return [];
        }
    } catch (error) {
        console.error('SQL Error:', error);
        console.error('Query:', query);
        throw error;
    }
}
