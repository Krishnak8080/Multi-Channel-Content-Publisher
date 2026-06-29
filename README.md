# Multi-Channel Content Publisher 🚀

A production-ready Proof of Concept (POC) admin dashboard CMS that lets you write a campaign post once and publish it simultaneously to a public Web feed, a Telegram Channel, and WhatsApp Business.

---

## 🏗️ Architecture & Core Thoughts

```mermaid
graph TD
    A[React Vite Dashboard Client] -->|HTTP REST + JWT| B[NodeJS Express API Server]
    B -->|Transaction RLS Context| C[(PostgreSQL Database hosted on Supabase)]
    B -->|Promise.allSettled Fan-out| D[Channel Handlers]
    D -->|Internal SQL| E[Web Feed Feed Endpoint]
    D -->|Telegram Bot API| F[Telegram Bot Channel]
    D -->|Meta Graph API| G[WhatsApp Recipient]
    B -->|Background node-cron| H[Scheduled Queue Poller]
    H -->|Execute Fan-out| D
```

### 1. Unified Publishing & Fanning Engine
The core of the server lies in `services/publishEngine.js` which implements parallel fanning using JavaScript's native `Promise.allSettled()`. This guarantees that a slow response or failure on one channel (like WhatsApp) does not block or cancel publishing on other channels. Each channel's success or failure is logged independently in the database.

### 2. Transaction-Scoped Database RLS
The Express backend connects to PostgreSQL using a single connection pool. To enforce Row-Level Security (RLS) at the database layer based on user roles, all queries are wrapped in transactions that inject local session variables:
- `SET LOCAL app.current_user_id = 'user_uuid'`
- `SET LOCAL app.current_user_role = 'super_admin | editor | viewer'`

PostgreSQL policies check these variables to dynamically control select, insert, and update operations, providing a robust second layer of defense below our Express routing middlewares.

### 3. JWT & Role-Based Access Control (RBAC)
We implement security-in-depth with three roles:
- **Super Admin**: Full database access + immediate campaign fanning.
- **Editor**: Access to create campaigns, save drafts, and update scheduling, but blocked from immediate publishing.
- **Viewer**: Read-only access to dashboard statistics, scheduled items, and logs.

---

## 📁 Folder Structure

```text
Multi-Channel Content Publisher/
├── client/                     # Vite + React Frontend
│   ├── src/
│   │   ├── components/         # Reusable layouts, Sidebar, Router guards
│   │   ├── context/            # AuthContext session provider
│   │   ├── pages/              # Login, Compose CMS, Scheduled logs, Analytics, Settings
│   │   ├── utils/              # Axios interceptor API helper
│   │   ├── App.jsx             # Router definition
│   │   └── index.css           # Tailwind CSS styles and theme variables
│   └── index.html              # HTML entry point (inter & outfit typography)
├── server/                     # Node.js + Express Backend
│   ├── config/                 # db connection pool setup with RLS transaction support
│   ├── db/                     # schema SQL and sandbox seed scripts
│   ├── middleware/             # JWT and RBAC guards
│   ├── routes/                 # Express controllers (auth, posts, feed, logs)
│   ├── services/               # Telegram, WhatsApp API services & publish fanout engine
│   └── server.js               # Entry point, initializes Express and Cron scheduler
└── .gitignore                  # Prevents env variables and dependencies from leak
```

---

## 🛠️ Installation & Setup

### Prerequisites
- Node.js (v18+)
- A Supabase Project (PostgreSQL Database)

### 1. Database Setup
1. Copy the SQL code from `server/db/schema.sql` into your Supabase Project's **SQL Editor** and run it.
2. This creates the tables, custom types, helper functions, and RLS policies.

### 2. Backend Setup
1. Navigate to the `server` directory and install dependencies:
   ```bash
   cd server
   npm install
   ```
2. Create and fill your `server/.env` file with your credentials (see template for instructions):
   ```ini
   PORT=5000
   DATABASE_URL=postgresql://postgres:[YOUR-PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres
   JWT_SECRET=super_secret_key_change_me_in_production
   
   # Bot tokens (Or leave as is for console sandbox simulations)
   TELEGRAM_BOT_TOKEN=your_token
   TELEGRAM_CHANNEL_ID=@your_channel
   WHATSAPP_ACCESS_TOKEN=your_whatsapp_access_token
   WHATSAPP_PHONE_NUMBER_ID=your_whatsapp_phone_number_id
   WHATSAPP_RECIPIENT_PHONE=recipient_number
   ```
3. Run the seeder to register dummy role credentials:
   ```bash
   npm run seed
   ```

### 3. Frontend Setup
1. Navigate to the `client` directory and install dependencies:
   ```bash
   cd ../client
   npm install
   ```
2. Start the Vite React local server:
   ```bash
   npm run dev
   ```
3. Open `http://localhost:5173` in your browser.

---

## 🚀 Running the Application

In separate terminal windows, run the following:

**Backend API & Scheduler:**
```bash
cd server
npm run dev
```

**Frontend CMS Client:**
```bash
cd client
npm run dev
```

---

## 🧪 Credentials for Local Testing
The database seeder initializes the following accounts:
* **Super Admin**: `super_admin@example.com` (password: `admin123`) — *Full access*
* **Editor**: `editor@example.com` (password: `editor123`) — *Can draft & schedule, cannot publish immediately*
* **Viewer**: `viewer@example.com` (password: `viewer123`) — *Read-only dashboard*
