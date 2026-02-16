import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Setup SQLite DB
const dbPath = path.resolve(__dirname, '../social-media-dashboard.db');
const db = new Database(dbPath);

async function main() {
    try {
        console.log('Running migration...');
        const migrationFile = path.resolve(__dirname, '001-create-tables.sql');
        const migrationSql = fs.readFileSync(migrationFile, 'utf8');

        // SQLite executes script with multiple statements using .exec()
        db.exec(migrationSql);

        console.log('Migration completed successfully.');
    } catch (error) {
        console.error('Migration failed:', error);
        process.exit(1);
    }
}

main();
