import { neon } from "@neondatabase/serverless";
import { createHash } from "crypto";

const sql = neon(process.env.DATABASE_URL);

// Simple SHA-256 hash for seeding (app will use proper bcrypt)
function hashPassword(password) {
  return createHash("sha256").update(password).digest("hex");
}

async function seed() {
  const hash = hashPassword("admin123");

  await sql`
    INSERT INTO users (email, password_hash, full_name, role, company_name)
    VALUES ('admin@sosyalmedya.com', ${hash}, 'Admin Kullanici', 'admin', 'Sosyal Medya Yonetim')
    ON CONFLICT (email) DO UPDATE SET password_hash = ${hash}
  `;

  console.log("Admin user seeded successfully!");
  console.log("Email: admin@sosyalmedya.com");
  console.log("Password: admin123");
}

seed().catch(console.error);
