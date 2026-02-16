# SosyalTakip - Sosyal Medya Yonetim Paneli

SosyalTakip is a Next.js application for managing social media accounts, tracking growth, and handling content requests.

## Prerequisites

- Node.js 18+
- PostgreSQL Database (e.g., Neon, Supabase, or local)

## Installation

1.  Clone the repository:
    ```bash
    git clone <repository-url>
    cd social-media-dashboard
    ```

2.  Install dependencies:
    ```bash
    npm install
    # or
    pnpm install
    # or
    yarn install
    ```

3. **Database Setup**

   The project is configured to use a local SQLite database for development ease.
   
   Run the migration script to create the database tables:
   ```bash
   node scripts/migrate.mjs
   ```
   This will create a `social-media-dashboard.db` file in the project root.

4. **Create Admin Account**

   Run the script to create a default admin user:
   ```bash
   node scripts/create-admin.mjs
   ```
   - **Email**: `admin@admin.com`
   - **Password**: `admin`

5. **Start the Development Server**
    ```bash
    npm run dev
    ```

## Features

- **Dashboard**: Overview of social accounts and requests.
- **Social Accounts**: Add and manage accounts from Instagram, Twitter, etc.
- **Requests**: Create services requests (follower boost, content creation, etc.).
- **Admin Panel**: Manage users and requests (requires `role: 'admin'` in database).

## Project Structure

- `app/`: Next.js app router pages and API routes.
- `components/`: Reusable React components.
- `lib/`: Utility functions and database connection.
- `scripts/`: Database migration and seed scripts.
