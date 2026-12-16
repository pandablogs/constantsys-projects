# Project Portfolio

Professional Next.js portfolio for showcasing projects with MongoDB storage and an admin panel for CRUD.

## Features

- Clean portfolio cards with category filters and browser mockup previews
- Dedicated project detail pages (`/projects/[slug]`)
- Admin panel (`/admin`) to add, edit, and delete projects
- Image support via **URL** or **upload** (max 2MB → Base64 stored in MongoDB)
- Sample seed data for quick start

## Setup

1. Install dependencies:

```bash
npm install
```

2. Copy env and set values:

```bash
cp .env.example .env.local
```

Required variables:

- `MONGODB_URI` — MongoDB Atlas connection string
- `ADMIN_PASSWORD` — password for admin API / unlock (set in env only, never commit it)

### Netlify + Atlas

In MongoDB Atlas → **Network Access**, add `0.0.0.0/0` (allow from anywhere) so Netlify serverless functions can connect. Without this, the site deploy succeeds but pages/API crash or time out.

3. Run locally:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Admin

1. Visit `/admin`
2. Unlock with `ADMIN_PASSWORD`
3. Add/edit projects, or click **Seed samples** to load demo entries

Admin write APIs expect header: `x-admin-password: <password>`

## Stack

- Next.js (App Router)
- MongoDB + Mongoose
- Tailwind CSS
