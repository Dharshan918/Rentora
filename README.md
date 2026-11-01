# Rentora — AI-Powered Peer-to-Peer Rental Marketplace

Rentora is a peer-to-peer rental marketplace application that allows users to rent underutilized products (electronics, cameras, power tools, sports equipment, etc.) within their local communities.

Built according to [docs/SRS.md](docs/SRS.md).

---

## 🛠 Tech Stack

- **Frontend**: React 18 / TypeScript, Vite, Tailwind CSS, Lucide Icons, Inter typography.
- **Backend**: Java 17/21, Spring Boot 3.3.5 (modular monolith), Spring Security (BCrypt, short-lived JWT + rotating refresh tokens), Spring Data JPA, Flyway migrations, OpenAPI 3 (Swagger).
- **AI Service**: Python, FastAPI, Gemini API adapters.
- **Persistence & Storage**: PostgreSQL 16 + `pgvector`, Redis 7, MinIO / AWS S3.
- **Payment Sandbox**: Provider-agnostic gateway adapter (default: Razorpay test mode / sandbox).

---

## 🚀 Quick Start

### Option A: Complete Docker Compose (Single Command)

```bash
# 1. Copy environment variables
cp .env.example .env

# 2. Start all services
docker compose -f infra/docker-compose.yml up --build -d
```

Services will be available at:
- **Frontend**: `http://localhost:5173`
- **Backend API & Swagger**: `http://localhost:8080/swagger-ui.html`
- **AI Service**: `http://localhost:8000/health`
- **MinIO Console**: `http://localhost:9001` (User: `rentora_minio`, Pass: `rentora_minio_secret`)

---

### Option B: Local Development (Native)

#### 1. Backend (`rentora-backend`)
```bash
cd rentora-backend
mvn clean spring-boot:run
```
*Note: Uses embedded in-memory H2 (PostgreSQL compatibility mode) with Flyway migrations by default, requiring no external database to start.*

#### 2. Frontend (`rentora-frontend`)
```bash
cd rentora-frontend
npm install
npm run dev
```

---

## 👥 Demo User Personas

Pre-seeded for instant demo testing:

| Role | Email | Password | Assigned Permissions |
| :--- | :--- | :--- | :--- |
| **Renter** | `renter@rentora.local` | `RentoraPass123!` | Browse, check availability, book, pay, review |
| **Owner** | `owner@rentora.local` | `RentoraPass123!` | Create listings, approve bookings, manage inventory |
| **Admin** | `admin@rentora.local` | `RentoraAdmin123!` | Dispute resolution, content moderation, audit logs |

---

## 🛡 Phase 1 — Foundation & Identity Status

- **FR-01 (Registration/Authentication)**: Implemented via `/api/v1/auth/register`, `/api/v1/auth/login`, and `/api/v1/auth/refresh`. BCrypt password hashing, short-lived access tokens, and rotating refresh tokens.
- **FR-02 (Access Control & RBAC)**: Role-based authorization (`ROLE_RENTER`, `ROLE_OWNER`, `ROLE_ADMIN`). Endpoints enforce roles and object ownership.
- **FR-03 (Profile & Saved Addresses)**: Implemented via `/api/v1/users/me` (GET/PUT) and `/api/v1/users/me/addresses` (GET/POST) with explicit geolocation consent handling.
- **FR-22 (Audit Logging)**: All authentication, registration, token rotation, and profile updates are written to `audit_logs`.
- **NFR-05 & NFR-09 (Security & Observability)**: Standard RFC-7807 error format (`code`, `message`, `traceId`, `fieldErrors`), correlation ID tracking (`X-Correlation-Id`), `/actuator/health` endpoint.
- **Automated Tests**:
  - `TC-01`: Register duplicate email returns HTTP 409 Conflict.
  - `TC-02`: Renter calling Admin API returns HTTP 403 Forbidden.
  - Token rotation validation (revocation of rotated refresh token).
  - Profile retrieval and update validation.

---

## ⚙️ Configuration & Assumptions

1. **Default Currency**: `INR` (`₹`) with formatting support for `USD` (`$`).
2. **Platform Fee**: Configurable default 10% on rental subtotal + 18% GST/Tax on platform fee.
3. **Hold Expiration**: Expiring holds cancel unpaid bookings after 30 minutes.
4. **Dispute Window**: 48 hours post-return before automated security deposit refund.
