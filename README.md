# DSIMS — Dynamic Security Incident Management System

> **Detect • Track • Investigate • Resolve**

A production-style Security Incident Management backend built with **Node.js, Express, PostgreSQL, Prisma, and JWT Authentication**.

---

## 🏗️ Project Structure

```
DSIMS/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma          # Database schema (Prisma)
│   ├── src/
│   │   ├── app.js                 # Express app setup
│   │   ├── config/
│   │   │   └── database.js        # Prisma client
│   │   ├── middleware/
│   │   │   ├── auth.js            # JWT auth + RBAC
│   │   │   ├── errorHandler.js    # Global error handler
│   │   │   └── validate.js        # Zod validation
│   │   ├── modules/
│   │   │   ├── auth/              # Register + Login
│   │   │   ├── incidents/         # All 5 incident APIs
│   │   │   └── audit/             # Audit log engine
│   │   └── utils/
│   │       └── logger.js
│   ├── server.js                  # Server entry point
│   ├── .env                       # Environment variables
│   └── package.json
└── docker-compose.yml             # Local PostgreSQL
```

---

## 🚀 Quick Start

### 1. Start the Database

```bash
docker-compose up -d
```

### 2. Install Dependencies

```bash
cd backend
npm install
```

### 3. Configure Environment

Edit `backend/.env` if needed:

```
DATABASE_URL="postgresql://postgres:password@localhost:5432/dsims_db"
JWT_SECRET="your-secret-key"
```

### 4. Run Migrations

```bash
npm run migrate
```
> Give the migration a name when prompted, e.g., `init`

### 5. Start the Server

```bash
npm run dev
```

Server runs at: `http://localhost:3000`

---

## 📡 API Reference

**Base URL:** `http://localhost:3000/api/v1`

| Method | Endpoint                        | Description                       | Auth       |
|--------|---------------------------------|-----------------------------------|------------|
| POST   | `/auth/register`                | Register a new user               | Public     |
| POST   | `/auth/login`                   | Login and get JWT token           | Public     |
| GET    | `/api/v1/health`                | Health check                      | Public     |
| POST   | `/incidents`                    | Create incident (Smart Recovery)  | All roles  |
| PATCH  | `/incidents/:id/status`         | Update incident status            | All roles  |
| GET    | `/incidents/:id`                | Get incident details              | All roles  |
| GET    | `/incidents`                    | List incidents (paginated)        | All roles  |
| DELETE | `/incidents/:id`                | Delete incident (soft)            | Admin/Manager |

---

## 🔐 Authentication

### Register

```bash
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Darshan",
    "email": "darshan@dsims.com",
    "password": "secret123",
    "role": "ADMIN"
  }'
```

### Login

```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "darshan@dsims.com", "password": "secret123"}'
```

Save the returned token:

```bash
export TOKEN="<jwt_token_here>"
```

---

## 🛡️ Incident APIs

### Create Incident (Full)

```bash
curl -X POST http://localhost:3000/api/v1/incidents \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Unauthorized Access Detected",
    "description": "Multiple failed login attempts from unknown IP",
    "severity": "HIGH",
    "source": "SIEM"
  }'
```

### Create Incident (Incomplete — Smart Recovery)

```bash
curl -X POST http://localhost:3000/api/v1/incidents \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title": "Suspicious Login"}'
```
DSIMS auto-fills missing fields and sets `needsReview: true`.

### Update Status

```bash
curl -X PATCH http://localhost:3000/api/v1/incidents/<id>/status \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status": "IN_PROGRESS"}'
```

### Get Incident Details

```bash
curl http://localhost:3000/api/v1/incidents/<id> \
  -H "Authorization: Bearer $TOKEN"
```

### List Incidents (with filters)

```bash
curl "http://localhost:3000/api/v1/incidents?page=1&limit=10&status=OPEN&severity=HIGH" \
  -H "Authorization: Bearer $TOKEN"
```

### Delete Incident

```bash
curl -X DELETE http://localhost:3000/api/v1/incidents/<id> \
  -H "Authorization: Bearer $TOKEN"
```

---

## 🔄 Incident Status Flow

```
OPEN → TRIAGED → IN_PROGRESS → CONTAINED → RESOLVED → CLOSED
```

## ⚡ Smart Incident Recovery

If any required field is missing, DSIMS automatically fills it with defaults and marks the incident for review:

| Field       | Default          |
|-------------|------------------|
| title       | Untitled Incident|
| description | Not Provided     |
| severity    | MEDIUM           |
| source      | UNKNOWN          |
| status      | OPEN             |

An audit log entry (`SYSTEM_AUTO_FILLED`) is created listing the missing fields.

---

## 📋 Tech Stack

| Layer      | Technology                |
|------------|---------------------------|
| Runtime    | Node.js                   |
| Framework  | Express.js                |
| Database   | PostgreSQL                |
| ORM        | Prisma                    |
| Auth       | JWT (jsonwebtoken)        |
| Validation | Zod                       |
| Hashing    | bcryptjs                  |
| Dev Server | Nodemon                   |
admin@dsims.local (Admin)
darshan@dsims.local (Analyst)
abinaya@dsims.local (Analyst)
The password for all of these accounts is password123.