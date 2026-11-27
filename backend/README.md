# Two-Sided Freelance Marketplace API

A production-ready, **Local-First, Cloud-Ready** RESTful API backend for a two-sided freelance marketplace platform built with **Node.js (ES Modules)**, **Express.js**, **PostgreSQL + Prisma ORM**, **Google Gemini AI (`@google/genai`)**, and pluggable adapters for **Google Cloud Storage** and **Google Cloud Tasks**.

Every feature runs **100% locally out of the box** using Docker PostgreSQL, local disk storage with HMAC-signed deliverable URLs, and an in-process async task dispatcher—while switching to **Google Cloud Platform (GCP)** under strict **Principle of Least Privilege (PoLP)** requires only changing `.env` flags.

---

## Table of Contents
- [Architecture Overview](#architecture-overview)
- [5-Minute Local Quickstart](#5-minute-local-quickstart)
- [Seeded Test Accounts](#seeded-test-accounts)
- [Two-Sided Marketplace Flows](#two-sided-marketplace-flows)
- [API Endpoints](#api-endpoints)
- [Deploying to GCP with Least Privilege](#deploying-to-gcp-with-least-privilege)

---

## Architecture Overview

```text
HTTP Request
   │
   ▼
Routes (OpenAPI 3.0 Swagger + Auth/RBAC + Multer + Zod Validate)
   │
   ▼
Controllers (Thin HTTP extraction & standardized responses)
   │
   ▼
Services (Business rules, ownership isolation, local/GCP adapters, Gemini AI)
   ├── Storage Adapter: STORAGE_DRIVER=local | gcs
   ├── Task Queue Adapter: TASK_DRIVER=local | cloudtasks
   └── Repositories (Pure Prisma PostgreSQL queries & atomic transactions)
```

### Local-to-GCP Adapter Parity
| Capability | Local Mode (`default`) | GCP Production Mode |
| --- | --- | --- |
| **Database** | Docker PostgreSQL 16 (`docker-compose.yml`) | Cloud SQL for PostgreSQL |
| **Public Assets** (`avatars/`, `gigs/`) | `uploads/public/` served via `/uploads` | Public GCS Bucket (`STORAGE_DRIVER=gcs`) |
| **Private Deliverables** (`deliverables/`) | `uploads/private/` + 15-min HMAC-signed URL | Private GCS Bucket + 15-min V4 Signed URL |
| **Async Order Notifications** | `setImmediate` + `x-worker-secret` header | Cloud Tasks + OIDC Token (`TASK_DRIVER=cloudtasks`) |
| **AI Assistants** | `@google/genai` (`gemini-2.5-flash`) | `@google/genai` (`gemini-2.5-flash`) |

---

## 5-Minute Local Quickstart

### Prerequisites
- Node.js `>= 20`
- Docker & Docker Compose

### Steps
1. **Start local PostgreSQL:**
   ```bash
   docker compose up -d
   ```
2. **Install dependencies and configure environment:**
   ```bash
   npm install
   cp .env.example .env
   ```
   *(Optional)* Add your `GEMINI_API_KEY` inside `.env` to enable `/api/v1/ai/*` endpoints. The server boots cleanly without it.
3. **Run Prisma migrations and seed realistic sample data:**
   ```bash
   npx prisma migrate dev --name init
   npm run db:seed
   ```
4. **Start the development server & open Swagger Docs:**
   ```bash
   npm run dev
   ```
   - API Base URL: `http://localhost:8080`
   - Interactive Swagger UI: `http://localhost:8080/api-docs`
   - Health Check: `http://localhost:8080/health`

---

## Seeded Test Accounts

All seeded accounts share the password: **`Password123!`**

| Role | Email | Notes |
| --- | --- | --- |
| `CLIENT` | `alice.client@example.com` | Owns open FinTech job & completed reviews |
| `CLIENT` | `budi.client@example.com` | Owns AI analytics job & pending gig order |
| `FREELANCER` | `clara.freelancer@example.com` | Backend/GCP specialist (2 gigs, 5.0 rating) |
| `FREELANCER` | `dimas.freelancer@example.com` | Frontend/Next.js specialist (1 gig, 5.0 rating) |
| `FREELANCER` | `elena.freelancer@example.com` | Gemini AI specialist (1 gig) |
| `ADMIN` | `admin@example.com` | Platform admin account |

---

## Two-Sided Marketplace Flows

### Flow A: Freelancer Service Listing (`GIG_DIRECT`)
1. **Freelancer** creates a Gig (`POST /api/v1/gigs`) with `BASIC`, `STANDARD`, and `PREMIUM` pricing tiers and uploads a thumbnail (`POST /api/v1/gigs/:id/thumbnail`).
2. **Client** browses gigs (`GET /api/v1/gigs`) and directly purchases a tier (`POST /api/v1/orders` → `status: PENDING`).
3. **Freelancer** accepts the order (`PATCH /api/v1/orders/:id/accept` → `IN_PROGRESS`).

### Flow B: Client Job Posting & Bidding (`JOB_PROPOSAL`)
1. **Client** publishes a `JobRequest` (`POST /api/v1/jobs` → `status: OPEN`).
2. **Freelancers** submit competing `Proposal`s (`POST /api/v1/jobs/:jobId/proposals`).
3. **Client** reviews proposals with freelancer ratings & AI summaries (`GET /api/v1/jobs/:jobId/proposals`) and accepts one (`PATCH /api/v1/proposals/:proposalId/accept`).
4. Inside a **Prisma atomic transaction**, the chosen proposal becomes `ACCEPTED`, competing pending proposals become `REJECTED`, the job moves to `IN_PROGRESS`, and a unified `Order` (`sourceType: JOB_PROPOSAL`, `status: IN_PROGRESS`) is created automatically.

### Flow C: Secure Deliverable Exchange, Completion & Reviews
1. **Freelancer** uploads the deliverable (`POST /api/v1/orders/:id/deliver`) into private storage (`deliverables/{orderId}/...` → `DELIVERED`).
2. **Client** or **Freelancer** requests a 15-minute signed download URL (`GET /api/v1/orders/:id/deliverable-url`). Locally, this returns an HMAC-signed `/api/v1/orders/:id/download?token=...&expires=...` URL; in GCP, it returns a GCS V4 Signed URL.
3. **Client** approves completion (`PATCH /api/v1/orders/:id/complete` → `COMPLETED`, also marking the linked `JobRequest` `COMPLETED` if applicable) and submits a 1–5 star review (`POST /api/v1/reviews`).

---

## API Endpoints

### Health & Docs
- `GET /health` — Verifies PostgreSQL connectivity and active `STORAGE_DRIVER` / `TASK_DRIVER`
- `GET /api-docs` — Interactive Swagger OpenAPI 3.0 documentation

### Auth & Users
- `POST /api/v1/auth/register` — Register (`CLIENT` or `FREELANCER`)
- `POST /api/v1/auth/login` — Login and receive JWT
- `GET /api/v1/auth/me` & `GET /api/v1/users/me` — Get authenticated profile
- `PATCH /api/v1/users/me` — Update profile (`name`, `bio`, `skills`)
- `POST /api/v1/users/me/avatar` — Upload profile avatar (`avatars/`)
- `GET /api/v1/users/:id` — Public user profile

### Gigs (Freelancer Listings)
- `GET /api/v1/gigs` — Search, filter, sort, and paginate active gigs
- `GET /api/v1/gigs/:id` — Get gig details
- `POST /api/v1/gigs` — Create gig (`FREELANCER`)
- `PATCH /api/v1/gigs/:id` — Update own gig (`FREELANCER`)
- `DELETE /api/v1/gigs/:id` — Delete own gig (`FREELANCER`)
- `POST /api/v1/gigs/:id/thumbnail` — Upload gig thumbnail (`gigs/`)

### Jobs & Proposals (Client Postings & Bidding)
- `GET /api/v1/jobs` — Search and filter job requests
- `GET /api/v1/jobs/:id` — Get job details
- `POST /api/v1/jobs` — Publish job request (`CLIENT`)
- `PATCH /api/v1/jobs/:id` — Update own `OPEN` job (`CLIENT`)
- `DELETE /api/v1/jobs/:id` — Delete own `OPEN`/`CANCELLED` job (`CLIENT`)
- `POST /api/v1/jobs/:jobId/proposals` — Submit proposal (`FREELANCER`)
- `GET /api/v1/jobs/:jobId/proposals` — View proposals on own job (`CLIENT`)
- `GET /api/v1/proposals/me` — View own submitted proposals (`FREELANCER`)
- `PATCH /api/v1/proposals/:proposalId/accept` — Atomically accept proposal & create order (`CLIENT`)
- `PATCH /api/v1/proposals/:proposalId/reject` — Reject pending proposal (`CLIENT`)
- `PATCH /api/v1/proposals/:proposalId/withdraw` — Withdraw own pending proposal (`FREELANCER`)

### Orders & Secure Deliverables
- `POST /api/v1/orders` — Purchase a gig tier directly (`CLIENT`)
- `GET /api/v1/orders` — List orders belonging to authenticated user
- `GET /api/v1/orders/:id` — Get order details (order participant only)
- `PATCH /api/v1/orders/:id/accept` — Accept `PENDING` direct gig order (`FREELANCER`)
- `POST /api/v1/orders/:id/deliver` — Upload private deliverable (`FREELANCER`)
- `GET /api/v1/orders/:id/deliverable-url` — Generate 15-min signed download URL (order participant only)
- `GET /api/v1/orders/:id/download` — Verify HMAC signature & stream local private deliverable
- `PATCH /api/v1/orders/:id/complete` — Approve delivery (`CLIENT`)
- `PATCH /api/v1/orders/:id/cancel` — Cancel `PENDING` order (order participant only)

### Reviews & Gemini AI
- `POST /api/v1/reviews` — Submit review for `COMPLETED` order (`CLIENT`)
- `GET /api/v1/reviews/freelancer/:freelancerId` — Paginated reviews for a freelancer
- `POST /api/v1/ai/generate-gig` — Generate structured Gig JSON from skill bullets (`FREELANCER`)
- `POST /api/v1/ai/generate-job-brief` — Generate structured Job brief from rough idea (`CLIENT`)
- `POST /api/v1/ai/match-recommendations` — AI matching for a `jobRequestId` or `freelancerId`
- `POST /api/v1/ai/summarize-reviews/:freelancerId` — Cache 3-bullet Gemini review summary on `User`

### Internal Background Workers
- `POST /api/v1/workers/order-notifications` — Protected by `x-worker-secret` locally or Cloud Tasks OIDC verification in GCP

---

## Deploying to GCP with Least Privilege

1. **Provision Isolated Service Accounts & Buckets:**
   ```bash
   export GCP_PROJECT_ID="your-gcp-project-id"
   export GCP_REGION="asia-southeast2"
   export CLOUD_RUN_SERVICE="freelance-marketplace-api"
   bash infra/setup-iam.sh
   ```
   This creates three dedicated Service Accounts (avoiding the Default Compute SA):
   - `sa-freelance-runtime`: Cloud Run service identity (`cloudsql.client`, `storage.objectAdmin` on the two app buckets, `cloudtasks.enqueuer`, `secretmanager.secretAccessor`, and `iam.serviceAccountTokenCreator` on itself for key-less V4 Signed URLs).
   - `sa-freelance-tasks-invoker`: Cloud Tasks OIDC identity with **only** `roles/run.invoker` on the Cloud Run service.
   - `sa-freelance-cicd`: Deployment identity (`run.developer`, `artifactregistry.writer`, `iam.serviceAccountUser` on `sa-freelance-runtime`).

2. **Build and Deploy Container (`Dockerfile` runs as non-root `node`):**
   ```bash
   gcloud builds submit --tag "${GCP_REGION}-docker.pkg.dev/${GCP_PROJECT_ID}/apps/freelance-api:latest"
   gcloud run deploy "${CLOUD_RUN_SERVICE}" \
     --image "${GCP_REGION}-docker.pkg.dev/${GCP_PROJECT_ID}/apps/freelance-api:latest" \
     --region "${GCP_REGION}" \
     --service-account "sa-freelance-runtime@${GCP_PROJECT_ID}.iam.gserviceaccount.com" \
     --set-env-vars "NODE_ENV=production,STORAGE_DRIVER=gcs,TASK_DRIVER=cloudtasks,GCP_PROJECT_ID=${GCP_PROJECT_ID},GCP_LOCATION=${GCP_REGION},GCS_PUBLIC_BUCKET=${GCP_PROJECT_ID}-freelance-public,GCS_PRIVATE_BUCKET=${GCP_PROJECT_ID}-freelance-private,CLOUD_TASKS_QUEUE=order-notifications-queue,WORKER_BASE_URL=https://YOUR_CLOUD_RUN_URL,TASKS_INVOKER_SA_EMAIL=sa-freelance-tasks-invoker@${GCP_PROJECT_ID}.iam.gserviceaccount.com"
   ```
3. **Re-run the Cloud Run invoker IAM binding** (if Cloud Run service did not exist during step 1):
   ```bash
   gcloud run services add-iam-policy-binding "${CLOUD_RUN_SERVICE}" \
     --region="${GCP_REGION}" \
     --member="serviceAccount:sa-freelance-tasks-invoker@${GCP_PROJECT_ID}.iam.gserviceaccount.com" \
     --role="roles/run.invoker"
   ```
