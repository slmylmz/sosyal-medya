import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const dbPath = path.resolve(__dirname, '../social-media-dashboard.db');
const db = new Database(dbPath);

async function createAdmin() {
    const email = 'admin@admin.com';
    const password = 'admin';
    const fullName = 'Admin User';

    // Check if user exists
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);

    if (user) {
        console.log(`User ${email} already exists.`);
        // Update to admin if not
        if (user.role !== 'admin') {
            db.prepare('UPDATE users SET role = ? WHERE email = ?').run('admin', email);
            console.log(`Updated ${email} to admin role.`);
        }
        return;
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Insert new admin
    const stmt = db.prepare(`
    INSERT INTO users (email, password_hash, full_name, role)
    VALUES (?, ?, ?, ?)
  `);

    stmt.run(email, hashedPassword, fullName, 'admin');

    console.log('Admin account created successfully!');
    console.log(`Email: ${email}`);
    console.log(`Password: ${password}`);
}

createAdmin().catch(console.error);
