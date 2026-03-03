# TaskManager — Full-Stack Production App

A production-ready Task Management System built with **Node.js + TypeScript + Express + Prisma + PostgreSQL** (backend) and **Next.js 14 App Router + Tailwind CSS** (frontend).

## Live Deployment
---
Live Application (Frontend)
https://task-manager-cyan-nine-52.vercel.app/
---
---
Backend API (Render)
https://taskmanager-1-gy1o.onrender.com/
---

---

## Project Structure

```
TaskManager/
├── backend/          # Express API (MVC architecture)
└── frontend/         # Next.js 14 App Router
```

---

## Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- npm or yarn

---

## Backend Setup

### 1. Navigate & install
```bash
cd TaskManager/backend
npm install
```

### 2. Configure environment
Edit `.env`:
```env
DATABASE_URL="postgresql://YOUR_USER:YOUR_PASSWORD@localhost:5432/taskmanager"
PORT=5000
NODE_ENV=development
ACCESS_TOKEN_SECRET=change_this_to_a_secure_random_string
REFRESH_TOKEN_SECRET=change_this_to_another_secure_random_string
ACCESS_TOKEN_EXPIRY=15m
REFRESH_TOKEN_EXPIRY=7d
FRONTEND_URL=http://localhost:3000
```

### 3. Create the database
```bash
psql -U postgres -c "CREATE DATABASE taskmanager;"
```

### 4. Run Prisma migrations
```bash
npm run prisma:generate
npm run prisma:migrate
```

### 5. Start the dev server
```bash
npm run dev
```
> API running at http://localhost:5000

### Test the health endpoint
```
GET http://localhost:5000/health
```

---

## Frontend Setup

### 1. Navigate & install
```bash
cd TaskManager/frontend
npm install
```

### 2. Configure environment
Edit `.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

### 3. Start the dev server
```bash
npm run dev
```
> App running at http://localhost:3000

---

## API Reference

### Auth Endpoints
| Method | Endpoint         | Auth? | Description          |
|--------|-----------------|-------|----------------------|
| POST   | /auth/register  | No    | Register new user    |
| POST   | /auth/login     | No    | Login, get tokens    |
| POST   | /auth/refresh   | Cookie| Refresh access token |
| POST   | /auth/logout    | Yes   | Logout, clear tokens |

### Task Endpoints (all require Bearer token)
| Method | Endpoint              | Description                          |
|--------|-----------------------|--------------------------------------|
| GET    | /tasks                | Get tasks (pagination/filter/search) |
| POST   | /tasks                | Create a task                        |
| GET    | /tasks/:id            | Get task by ID                       |
| PATCH  | /tasks/:id            | Update task                          |
| DELETE | /tasks/:id            | Delete task                          |
| PATCH  | /tasks/:id/toggle     | Toggle PENDING ↔ COMPLETED           |

### Query params for GET /tasks
- `?page=1&limit=9` — Pagination
- `?status=PENDING` or `?status=COMPLETED` — Filter by status
- `?search=keyword` — Search by title

---

## Architecture

### Backend (MVC)
```
Routes → Controllers → Services → Prisma ORM → PostgreSQL
```
- **Routes**: Define endpoints, apply validation middleware
- **Controllers**: Handle HTTP request/response cycle
- **Services**: Business logic, database operations
- **Middlewares**: Auth, error handling, Zod validation

### Frontend
- **AuthContext**: Global auth state + session restoration
- **Axios interceptors**: Auto-attach tokens, auto-refresh on 401
- **React Hook Form + Zod**: Form validation
- **React Hot Toast**: Notifications

### Security
- Access tokens: 15min expiry, stored in memory only
- Refresh tokens: 7 days, stored in HTTP-only cookie + DB
- bcrypt password hashing (12 rounds)
- CORS configured for frontend origin only

---

## Production Build

### Backend
```bash
cd backend
npm run build
npm start
```

### Frontend
```bash
cd frontend
npm run build
npm start
```

---

## 🛠 Useful Scripts

| Script                        | Description               |
|-------------------------------|---------------------------|
| `npm run dev`                 | Start dev server          |
| `npm run build`               | Build for production      |
| `npm run prisma:migrate`      | Run DB migrations         |
| `npm run prisma:studio`       | Open Prisma Studio (GUI)  |
| `npm run prisma:generate`     | Regenerate Prisma client  |
