# 🔐 Student Portal — 2-Layer Encrypted CRUD

A full-stack monorepo built with **Turborepo**, featuring a React + TypeScript frontend and a Node.js + Express + TypeScript backend, with **dual-layer AES-256 encryption** on all sensitive student data stored in MongoDB.

---

## 📁 Folder Structure

```
task-react-node-typescript/         ← Turbo monorepo root
├── turbo.json                      ← Turborepo pipeline config
├── package.json                    ← Workspace root
├── .env.example                    ← Environment variable template
├── client/                         ← React + Vite + Tailwind 4 frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── LoginForm.tsx       ← Email/password login with validation
│   │   │   ├── StudentForm.tsx     ← Create/Edit student modal form
│   │   │   └── StudentList.tsx     ← CRUD table with search & pagination
│   │   ├── hooks/
│   │   │   └── useAuthStore.ts     ← Lightweight global auth state
│   │   ├── pages/
│   │   │   └── Dashboard.tsx       ← Protected dashboard page
│   │   ├── types/
│   │   │   └── index.ts            ← Shared TypeScript types
│   │   ├── utils/
│   │   │   ├── api.ts              ← Axios client with JWT interceptor
│   │   │   └── crypto.ts           ← Frontend AES-256 L1 encryption ← ★
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css               ← Tailwind 4 + design tokens
│   ├── vite.config.ts
│   └── package.json
└── server/                         ← Node.js + Express + TypeScript backend
    ├── src/
    │   ├── controllers/
    │   │   ├── authController.ts   ← Login, JWT issuance
    │   │   └── studentController.ts← CRUD with 2-layer encrypt/decrypt ← ★
    │   ├── middleware/
    │   │   └── auth.ts             ← JWT authentication middleware
    │   ├── models/
    │   │   ├── Admin.ts            ← Admin user model
    │   │   └── Student.ts          ← Student schema (stores encrypted data)
    │   ├── routes/
    │   │   ├── authRoutes.ts
    │   │   └── studentRoutes.ts
    │   ├── utils/
    │   │   └── crypto.ts           ← Backend AES-256 L2 encryption ← ★
    │   ├── app.ts
    │   └── server.ts               ← Entry point + DB seed
    └── package.json
```

---

## 🛠 Tech Stack

| Layer      | Technology                        |
|------------|-----------------------------------|
| Frontend   | React 19, Vite 6, TypeScript 5.7  |
| Styling    | Tailwind CSS v4 (Vite plugin)     |
| Forms      | react-hook-form                   |
| HTTP       | Axios                             |
| Routing    | React Router v7                   |
| Backend    | Node.js 18+, Express 4, TypeScript|
| Database   | MongoDB + Mongoose 8              |
| Auth       | JWT (jsonwebtoken) + bcryptjs     |
| Encryption | crypto-js (AES-256)               |
| Monorepo   | Turborepo 2                       |

---

## 🔐 How Encryption Works

This app uses **2-layer AES-256 encryption** on all sensitive fields:
`fullName`, `email`, `phone`, `address`, and `password`.

### Encryption Flow (Write)

```
User types plain text
       │
       ▼
[Frontend] encryptL1(plainText, FRONTEND_KEY)
       │  → AES-256 ciphertext (L1)
       │
  HTTP POST (L1-encrypted payload)
       │
       ▼
[Backend] encryptL2(l1Cipher, BACKEND_KEY)
       │  → AES-256 double-encrypted (L1 + L2)
       │
       ▼
[MongoDB] stores L2(L1(plaintext))
```

### Decryption Flow (Read)

```
[MongoDB] returns L2(L1(plaintext))
       │
       ▼
[Backend] decryptL2(stored, BACKEND_KEY)
       │  → returns L1-encrypted text
       │
  HTTP response (L1-encrypted payload)
       │
       ▼
[Frontend] decryptL1(l1Cipher, FRONTEND_KEY)
       │  → plain text rendered to user
```

### Key Points

- **Frontend key** (`VITE_FRONTEND_ENCRYPTION_KEY`): 32-char AES key baked into client bundle via Vite env
- **Backend key** (`BACKEND_ENCRYPTION_KEY`): 32-char AES key stored only on the server, never exposed to clients
- **Passwords**: Sent L1-encrypted, then L2-encrypted before storage. During login, the server decrypts L1 and uses bcrypt to compare. Raw passwords are **never stored or logged**
- Even if the MongoDB database is fully dumped, attackers see only double-encrypted blobs — they would need both keys to recover any data

---

## ⚡ Setup Instructions

### Prerequisites

- Node.js ≥ 18
- MongoDB running locally (`mongodb://localhost:27017`) or a MongoDB Atlas URI
- npm ≥ 9

### 1. Clone & Install

```bash
git clone https://github.com/Antaripcha/task-react-node-typescript
cd task-react-node-typescript

# Install all workspaces via turbo
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
# Edit .env and fill in your MongoDB URI and secret keys
```

**.env** (root — shared by turbo tasks):

```env
MONGODB_URI=mongodb://localhost:27017/student_db
PORT=5000
BACKEND_ENCRYPTION_KEY=backend-secret-key-32chars-here!!
VITE_FRONTEND_ENCRYPTION_KEY=frontend-secret-key-32chars-here!
JWT_SECRET=jwt-super-secret-key-change-in-prod
```

> ⚠️ **Security**: In production, use long random strings (e.g. `openssl rand -hex 16`). The `VITE_` prefix exposes the key to the browser bundle — this is intentional for L1 decryption but means L1 alone is not server-secret.

### 3. Run Development Servers

```bash
# Start both client (port 3000) and server (port 5000) simultaneously
npm run dev
```

Turborepo runs both workspaces in parallel. The Vite dev server proxies `/api` → `http://localhost:5000`.

### 4. Open the App

- Frontend: http://localhost:3000
- Backend health: http://localhost:5000/api/health

### 5. Default Login

```
Email:    admin@portal.com
Password: admin123
```

The admin user is auto-seeded on first server startup.

---

## 📡 API Routes

| Method | Endpoint            | Auth | Description               |
|--------|---------------------|------|---------------------------|
| POST   | `/api/auth/login`   | ❌   | Authenticate, get JWT     |
| POST   | `/api/register`     | ✅   | Create new student        |
| GET    | `/api/students`     | ✅   | Get all students          |
| PUT    | `/api/student/:id`  | ✅   | Update student by ID      |
| DELETE | `/api/student/:id`  | ✅   | Delete student by ID      |
| GET    | `/api/health`       | ❌   | Server health check       |

All protected routes require `Authorization: Bearer <token>` header.

---

## 🏗 Production Build

```bash
npm run build
# client → client/dist
# server → server/dist

# Run production server
cd server && node dist/server.js
```

Serve `client/dist` with nginx or any static host. Point `/api` to the Node server.

---

## 🗑 Student Fields

| Field       | Type   | Encrypted | Notes                        |
|-------------|--------|-----------|------------------------------|
| fullName    | string | ✅ L1+L2  |                              |
| email       | string | ✅ L1+L2  | Unique constraint            |
| phone       | string | ✅ L1+L2  |                              |
| dob         | string | ❌        | Date stored plaintext        |
| gender      | enum   | ❌        | Enum stored plaintext        |
| address     | string | ✅ L1+L2  |                              |
| course      | string | ❌        | Course name stored plaintext |
| password    | string | ✅ L1+L2  | Never returned to client     |

---
## Screenshots

| Page | Screenshot |
|------|------------|
| Login Page | ![Login](screenshots/login.png) |
| Dashboard | ![Dashboard](screenshots/dashboard.png) |
| Student Form | ![Form](screenshots/student-form.png) |
| Database Modal | ![Database](screenshots/mongodb.png) |

## 🧪 Development Notes

- **TypeScript strict mode** enabled on both client and server
- **Vite proxy** (`/api` → `:5000`) avoids CORS issues in development
- **react-hot-toast** for non-intrusive notifications
- **react-hook-form** for efficient, validated form handling
- **Lucide React** for consistent iconography
- Pagination (8 per page) and client-side search in the student list

---

<!-- *Built as a full-stack TypeScript assessment submission.* -->
