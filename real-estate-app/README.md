# EstateHub — Real Estate Listings Management Website

A full-stack real estate platform built with React + Vite, Node.js + Express, and Supabase.

## Tech Stack

- **Frontend**: React 18 (Vite) + Tailwind CSS + Framer Motion
- **Backend**: Node.js + Express.js
- **Database + Auth**: Supabase (PostgreSQL + Auth)
- **Storage**: Supabase Storage
- **Icons**: Lucide React | **Notifications**: React Hot Toast

---

## Project Structure

```
real-estate-app/
├── client/        # React frontend (Vite)
├── server/        # Node + Express backend
├── supabase/      # SQL schema
└── README.md
```

---

## Setup Instructions

### 1. Supabase

1. Go to your Supabase project dashboard
2. Navigate to **SQL Editor**
3. Open and run `supabase/schema.sql` — this creates all tables, RLS policies, and storage buckets
4. Go to **Settings → API** to get:
   - **Project URL** → `SUPABASE_URL`
   - **anon public** key → `VITE_SUPABASE_ANON_KEY` (client)
   - **service_role** key → `SUPABASE_SERVICE_ROLE_KEY` (server — keep secret!)

### 2. Create Your First Admin User

1. Go to **Authentication → Users** in Supabase
2. Click **Add User** and create your admin account
3. Then in the SQL Editor, run:

```sql
UPDATE public.profiles
SET role = 'admin'
WHERE email = 'your-email@example.com';
```

### 3. Server Setup

```bash
cd server
npm install

# The .env is already configured with your Supabase credentials.
# Update CLIENT_URL if your frontend runs on a different port.

npm run dev
# Server starts on http://localhost:5000
```

### 4. Client Setup

```bash
cd client
npm install

# Edit client/.env — replace VITE_SUPABASE_ANON_KEY with your actual anon key
# from Supabase Dashboard → Settings → API → anon public key

npm run dev
# App starts on http://localhost:5173
```

---

## Environment Variables

### server/.env
```
PORT=5000
CLIENT_URL=http://localhost:5173
SUPABASE_URL=https://ylwifukszirvhbhkqfxj.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<your service role key>
```

### client/.env
```
VITE_SUPABASE_URL=https://ylwifukszirvhbhkqfxj.supabase.co
VITE_SUPABASE_ANON_KEY=<your anon key — from Supabase Dashboard>
VITE_API_URL=http://localhost:5000
```

> **IMPORTANT**: The `VITE_SUPABASE_ANON_KEY` is NOT the same as the service role key.
> Get it from: Supabase Dashboard → Settings → API → **anon public** (not service_role).

---

## Available Pages

### Public
| Route | Page |
|-------|------|
| `/` | Home (hero, featured listings, agent section) |
| `/listings` | All Listings with filters |
| `/listings/:id` | Listing Detail |
| `/about` | About Us |
| `/team` | Our Team |
| `/contact` | Contact |

### Admin (protected)
| Route | Page |
|-------|------|
| `/admin/login` | Login |
| `/admin/dashboard` | Dashboard |
| `/admin/listings` | Manage Listings |
| `/admin/listings/new` | Add Listing |
| `/admin/listings/:id/edit` | Edit Listing |
| `/admin/team` | Manage Team (admin only) |
| `/admin/profile` | My Profile |

---

## Role Permissions

| Feature | Admin | Agent |
|---------|-------|-------|
| Add listings | ✅ | ✅ |
| Edit own listings | ✅ | ✅ |
| Edit any listing | ✅ | ❌ |
| Delete listings | ✅ | ❌ |
| Manage team | ✅ | ❌ |
| View contacts | ✅ | ❌ |

---

## Running Both Servers

Open two terminal windows:

**Terminal 1 — Backend**
```bash
cd real-estate-app/server
npm run dev
```

**Terminal 2 — Frontend**
```bash
cd real-estate-app/client
npm run dev
```

Then open [http://localhost:5173](http://localhost:5173)
