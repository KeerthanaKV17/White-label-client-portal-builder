# White-Label Client Portal Builder

A production-ready SaaS application for agencies to create branded client portals. Built with FastAPI, PostgreSQL, React, and Tailwind CSS.

## Features

- **Multi-tenant Architecture** — Each agency has isolated data, branding, and client workspaces
- **Agency Branding** — Custom logo, colors, and domain per agency
- **Project Management** — Timeline, milestones, and deliverable approval workflow
- **Client-Agency Chat** — Real-time messaging per project
- **File Management** — Secure file uploads via AWS S3 or Supabase Storage
- **Invoice & Payments** — Stripe-powered invoicing with payment links
- **Analytics Dashboard** — Revenue charts, project stats
- **Role-Based Auth** — Agency Admin vs Client roles with JWT
- **Dark/Light Mode** — System-aware theme toggle
- **Responsive UI** — Works on all screen sizes

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | FastAPI, Python 3.12 |
| Database | PostgreSQL 16, SQLAlchemy 2, Alembic |
| Auth | JWT (python-jose), bcrypt |
| Storage | AWS S3 or Supabase Storage |
| Payments | Stripe |
| Frontend | React 18, Vite |
| State | TanStack Query (React Query v5) |
| Styling | Tailwind CSS 3 |
| HTTP | Axios |
| Routing | React Router v6 |
| Charts | Recharts |

---

## Project Structure

```
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI app entry
│   │   ├── config.py            # Settings via pydantic-settings
│   │   ├── database.py          # SQLAlchemy engine + session
│   │   ├── models/              # SQLAlchemy ORM models
│   │   ├── schemas/             # Pydantic request/response schemas
│   │   ├── services/            # Business logic layer
│   │   ├── routes/              # FastAPI routers
│   │   ├── dependencies/        # Auth dependencies
│   │   └── utils/               # JWT, password, pagination helpers
│   ├── alembic/                 # Database migrations
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── components/          # Reusable UI components
│   │   ├── pages/               # Route-level page components
│   │   │   ├── auth/            # Login, Register
│   │   │   ├── agency/          # Agency dashboard pages
│   │   │   └── client/          # Client portal pages
│   │   ├── layouts/             # Sidebar layout wrappers
│   │   ├── services/            # Axios API service modules
│   │   ├── hooks/               # React Query custom hooks
│   │   ├── context/             # Auth + Theme context
│   │   ├── routes/              # Protected route + app router
│   │   └── utils/               # Formatters, helpers
│   ├── package.json
│   ├── tailwind.config.js
│   ├── vite.config.js
│   ├── Dockerfile
│   └── .env.example
│
├── docker-compose.yml           # Production compose
├── docker-compose.dev.yml       # Dev dependencies only (DB + Redis)
└── README.md
```

---

## Database Schema

```
users           → id, email, password_hash, full_name, role, is_active
agencies        → id, owner_id→users, name, slug, logo_url, colors, plan
clients         → id, agency_id→agencies, user_id→users, contact_name, email
projects        → id, agency_id→agencies, client_id→clients, name, status, budget
milestones      → id, project_id→projects, title, due_date, status, order
deliverables    → id, milestone_id→milestones, title, status, file_url, feedback
files           → id, project_id→projects, uploader_id→users, file_url
messages        → id, project_id→projects, sender_id→users, content
invoices        → id, agency_id, client_id, total, status, line_items (JSONB)
notifications   → id, user_id→users, type, title, is_read
```

---

## Quick Start

### Option 1: Docker Compose (Recommended)

```bash
# 1. Clone and enter directory
cd "White-label client portal builder"

# 2. Set up backend env
cp backend/.env.example backend/.env
# Edit backend/.env with your Stripe keys, Supabase/S3 credentials

# 3. Set up frontend env
cp frontend/src/.env.example frontend/.env
# Edit frontend/.env with VITE_STRIPE_PUBLISHABLE_KEY

# 4. Start all services
docker-compose up --build

# API:      http://localhost:8000
# Docs:     http://localhost:8000/api/docs
# Frontend: http://localhost:80
```

### Option 2: Local Development

#### Prerequisites
- Python 3.12+
- Node.js 20+
- PostgreSQL 14+

#### Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env with your database URL and API keys

# Run database migrations
alembic upgrade head

# Start development server
uvicorn app.main:app --reload --port 8000
```

#### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Configure environment
cp src/.env.example .env
# Edit .env

# Start development server
npm run dev
```

The frontend dev server runs on **http://localhost:5173** and proxies `/api` to the backend.

---

## Environment Variables

### Backend (`backend/.env`)

| Variable | Description | Required |
|----------|-------------|----------|
| `DATABASE_URL` | PostgreSQL connection string | Yes |
| `SECRET_KEY` | JWT signing key (generate with `openssl rand -hex 32`) | Yes |
| `STORAGE_BACKEND` | `"supabase"` or `"s3"` | Yes |
| `SUPABASE_URL` | Supabase project URL | If using Supabase |
| `SUPABASE_KEY` | Supabase anon key | If using Supabase |
| `AWS_ACCESS_KEY_ID` | AWS credentials | If using S3 |
| `AWS_SECRET_ACCESS_KEY` | AWS credentials | If using S3 |
| `S3_BUCKET_NAME` | S3 bucket name | If using S3 |
| `STRIPE_SECRET_KEY` | Stripe secret key | Yes (payments) |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook secret | Yes (webhooks) |

### Frontend (`frontend/.env`)

| Variable | Description |
|----------|-------------|
| `VITE_API_URL` | Backend API URL (default: `/api/v1`) |
| `VITE_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key |

---

## API Documentation

After starting the backend, visit:
- **Swagger UI**: http://localhost:8000/api/docs
- **ReDoc**: http://localhost:8000/api/redoc

### Key Endpoints

```
POST   /api/v1/auth/register/agency    # Register agency + owner
POST   /api/v1/auth/login              # Login (returns JWT)
POST   /api/v1/auth/refresh            # Refresh tokens
GET    /api/v1/auth/me                 # Current user

GET    /api/v1/agency                  # Get agency settings
PUT    /api/v1/agency/branding         # Update colors/logo
POST   /api/v1/agency/logo             # Upload agency logo

GET    /api/v1/clients                 # List clients
POST   /api/v1/clients                 # Create client
POST   /api/v1/clients/:id/invite      # Invite client (creates user account)

GET    /api/v1/projects                # List projects
POST   /api/v1/projects                # Create project
GET    /api/v1/projects/:id            # Project detail with milestones
POST   /api/v1/projects/:id/milestones # Add milestone
PUT    /api/v1/projects/deliverables/:id # Update deliverable status

GET    /api/v1/projects/:id/messages   # Get chat messages
POST   /api/v1/projects/:id/messages   # Send message

POST   /api/v1/projects/:id/files      # Upload file
GET    /api/v1/projects/:id/files      # List files

GET    /api/v1/invoices                # List invoices
POST   /api/v1/invoices                # Create invoice
POST   /api/v1/invoices/:id/payment-link # Create Stripe checkout

GET    /api/v1/analytics               # Agency metrics

POST   /api/v1/webhooks/stripe         # Stripe webhook handler
```

---

## Authentication Flow

1. Agency registers at `/register` → creates User + Agency records
2. Login returns `access_token` (24h) + `refresh_token` (30d)
3. Tokens stored in `localStorage`
4. Axios interceptor attaches `Authorization: Bearer <token>`
5. On 401, interceptor auto-refreshes token using refresh token
6. Agency can invite clients: creates a User with CLIENT role

### Roles

| Role | Access |
|------|--------|
| `agency_admin` | Full agency management, all CRUD |
| `agency_member` | Read + limited write (no delete) |
| `client` | Own projects, files, invoices, chat |

---

## Stripe Payment Flow

1. Agency creates invoice with line items → saved as `draft`
2. Agency clicks "Send" → calls `/invoices/:id/payment-link`
3. Backend creates Stripe Checkout Session → returns URL
4. Invoice `payment_url` updated, status set to `sent`
5. Client clicks "Pay Now" → redirected to Stripe Checkout
6. On success → Stripe sends `checkout.session.completed` webhook
7. Backend webhook handler marks invoice as `paid`

### Testing Webhooks Locally

```bash
# Install Stripe CLI
stripe login
stripe listen --forward-to localhost:8000/api/v1/webhooks/stripe

# Use test card: 4242 4242 4242 4242
```

---

## File Upload Flow

1. Frontend sends multipart form to `/projects/:id/files`
2. Backend streams file to S3 or Supabase Storage
3. Returns public URL stored in `files` table
4. Files are namespaced by `projects/{project_id}/{uuid}_{filename}`

---

## Production Deployment

### Railway / Render

```bash
# Backend: set env vars in dashboard, use provided DATABASE_URL
# Build command: pip install -r requirements.txt && alembic upgrade head
# Start command: uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

### Vercel (Frontend)

```bash
cd frontend
vercel deploy
# Set VITE_API_URL to your backend URL in project settings
```

### AWS / GCP with Docker

```bash
# Build and push images
docker build -t portal-backend ./backend
docker build -t portal-frontend ./frontend

# Update docker-compose.yml with production DATABASE_URL
# Run with: docker-compose up -d
```

---

## Development Notes

### Adding a New Feature

1. **Backend**: Add model → schema → service → route → include in `main.py`
2. **Frontend**: Add service file → React Query hook → page/component

### Database Migrations

```bash
cd backend
# Create new migration
alembic revision --autogenerate -m "add new table"
# Apply migrations
alembic upgrade head
# Rollback
alembic downgrade -1
```

### Seeding Test Data

```python
# Run from backend/ directory
python -c "
from app.database import SessionLocal
from app.services.auth_service import register_agency
from app.schemas.auth_schema import AgencyRegister
db = SessionLocal()
register_agency(db, AgencyRegister(
    email='admin@test.com',
    password='password123',
    full_name='Test Admin',
    agency_name='Test Agency',
    agency_slug='test-agency',
))
db.close()
print('Done')
"
```
