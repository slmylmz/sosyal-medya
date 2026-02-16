-- Seed admin user (password: admin123)
-- bcrypt hash for 'admin123': $2a$10$...  We'll use the app to create admin.
-- For now, insert a placeholder that the seed script will handle.
INSERT INTO users (email, password_hash, full_name, role, company_name)
VALUES ('admin@sosyalmedya.com', '$2b$10$placeholder', 'Admin', 'admin', 'Sosyal Medya Yonetim')
ON CONFLICT (email) DO NOTHING;
