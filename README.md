# Rentora — AI-Powered Peer-to-Peer Rental Marketplace

[![Stack](https://img.shields.io/badge/Stack-React%20%7C%20Spring%20Boot%203%20%7C%20FastAPI%20%7C%20Postgres-5B5FEF.svg)](docs/SRS.md)
[![Java](https://img.shields.io/badge/Java-21-orange.svg)](rentora-backend/)
[![Python](https://img.shields.io/badge/Python-3.11%20%7C%20FastAPI-blue.svg)](rentora-ai/)
[![Frontend](https://img.shields.io/badge/Frontend-React%2018%20%7C%20TypeScript%20%7C%20Tailwind-22C7B8.svg)](rentora-frontend/)
[![Database](https://img.shields.io/badge/PostgreSQL-16%20%2B%20pgvector-336791.svg)](infra/)
[![License](https://img.shields.io/badge/License-Proprietary-gray.svg)](#)

> **Rentora** is a production-grade, hyper-local peer-to-peer (P2P) rental marketplace that enables verified community members to safely lend and rent high-value physical goods (cameras, drones, power tools, outdoor camping gear, AV equipment, and consumer appliances) with escrow deposits, automated verification, and AI-assisted workflows.

Built strictly according to the enterprise Software Requirements Specification in [docs/SRS.md](docs/SRS.md).

---

## 📑 Table of Contents

- [Architectural Overview](#-architectural-overview)
- [Key Features](#-key-features)
- [System Invariants & Safeguards](#-system-invariants--safeguards)
- [Tech Stack](#-tech-stack)
- [Repository Structure](#-repository-structure)
- [Quick Start Guide](#-quick-start-guide)
  - [Option A: Docker Compose (Recommended)](#option-a-docker-compose-recommended)
  - [Option B: Local Native Development](#option-b-local-native-development)
- [Pre-Seeded Demo Personas](#-pre-seeded-demo-personas)
- [Subsystem Breakdown](#-subsystem-breakdown)
  - [1. Backend Service (Spring Boot 3)](#1-backend-service-spring-boot-3)
  - [2. AI Microservice (FastAPI + Gemini)](#2-ai-microservice-fastapi--gemini)
  - [3. Frontend Application (React + Vite)](#3-frontend-application-react--vite)
- [API Reference & Documentation](#-api-reference--documentation)
- [Testing & Quality Assurance](#-testing--quality-assurance)
- [Environment Configuration](#-environment-configuration)
- [Design System & UI Palette](#-design-system--ui-palette)

---

## 🏛 Architectural Overview

Rentora follows a **resilient modular architecture** designed around high availability, financial safety, and deterministic state transitions:

```mermaid
graph TD
    Client[Web & Mobile Clients - React 18 / Tailwind]
    Gateway[Reverse Proxy / Ingress]
    
    subgraph Core Platform
        Backend[Spring Boot 3.3.5 Modular Monolith]
        Postgres[(PostgreSQL 16 + pgvector)]
        Redis[(Redis 7 - Cache & Locks)]
        Storage[(MinIO / AWS S3)]
    end

    subgraph Intelligence Subsystem
        AIService[FastAPI AI Microservice]
        Gemini[Google Gemini 1.5 Pro / Flash]
    end

    subgraph External Integrations
        PaymentGateway[Razorpay Sandbox / Payment Gateway]
        SMS[Notification & Webhook Dispatchers]
    end

    Client -->|HTTPS / REST| Gateway
    Gateway --> Client
    Gateway --> Backend
    Gateway --> AIService

    Backend -->|Data Persistence & Vectors| Postgres
    Backend -->|Session, Holds & Caching| Redis
    Backend -->|Media Storage| Storage
    Backend -->|REST / Circuit Breaker| AIService
    Backend -->|Escrow & Webhooks| PaymentGateway

    AIService -->|Hybrid RAG & Function Calling| Gemini
    AIService -->|Vector Distance Queries| Postgres
```

---

## ✨ Key Features

### 🛍 Marketplace & Discovery
- **Hyper-Local Geolocation Filtering**: Search items by radius (1 km, 5 km, 15 km), neighborhood, and city boundaries.
- **Hybrid RAG & Semantic Search**: Combines BM25 keyword matching with dense vector embeddings (`text-embedding-004`) via Reciprocal Rank Fusion (RRF).
- **Multi-Angle Visual Gallery**: High-resolution image uploads with MinIO/S3 object storage, thumbnail generation, and primary image selection.
- **Dynamic Pricing Engine**: Algorithmic price recommendations based on historical demand, seasonality, product category, and item condition.

### 📅 Booking, Escrow & Order Lifecycle
- **Exclusion Constraint Concurrency**: PostgreSQL `daterange` exclusion constraints and row-level `SELECT FOR UPDATE` locking eliminate double-booking race conditions.
- **Two-Phase Escrow Settlement**: Security deposits and rental fees are safely authorized and captured into escrow.
- **State Machine Transitions**: Fully audited lifecycle: `REQUESTED` ➔ `APPROVED` ➔ `PAID` ➔ `ACTIVE` ➔ `COMPLETED` (or `CANCELLED` / `DISPUTED`).
- **Multi-Item Rental Cart**: Aggregate rentals from multiple owners into a unified checkout with combined deposit tracking.

### 🛡 Trust, Safety & Operations
- **Reciprocal Reviews (`FR-13`)**: Mutual 5-star ratings and verified text reviews allowed strictly once per completed rental booking `(booking_id, reviewer_id)`.
- **Dispute Resolution Workbench (`FR-14`)**: Dispute filing freezes automated security deposit release. Dedicated admin workbench for evidence examination, AI proposal auditing, and manual payout confirmation.
- **AI Condition Inspection (`FR-36`)**: Multimodal image comparison using Gemini 1.5 Pro to detect pre-existing scratches, cosmetic defects, or check-out discrepancies.
- **Fraud Detection & Content Moderation (`FR-35`)**: Real-time screening of listings, communications, and user transactions for policy violations and off-platform payment attempts.
- **In-App Notification Center (`FR-15`)**: Real-time alerts for booking requests, approvals, payment events, reminders, and dispute updates.

---

## 🔒 System Invariants & Safeguards

Rentora enforces strict non-negotiable invariants across all layers:

1. **AI Offline Resilience**: Core catalog browsing, booking checkout, order management, and payment reconciliation remain **100% operational** even if the AI microservice is degraded or completely offline. Every AI call is shielded with configurable timeouts, retries, and graceful fallbacks.
2. **Zero Autonomous Financial Execution**: The LLM acts exclusively as an advisory copilot. It **never** autonomously initiates refunds, releases escrow deposits, charges credit cards, or modifies product prices. Payouts require explicit human admin or party confirmation.
3. **Deterministic Financial Safety**: All currency calculations use `BigDecimal` / `NUMERIC` representations with explicit rounding rules. Client-supplied amounts and prices are **never** trusted; all totals are strictly recalculated server-side.
4. **Data Isolation & RBAC**: Strict object-level ownership checks (`ownerId`, `renterId`) and role-based permissions (`ROLE_RENTER`, `ROLE_OWNER`, `ROLE_ADMIN`) are enforced on every endpoint.
5. **Idempotency & Replay Protection**: Payment webhooks and financial mutations use cryptographic signature validation and idempotency keys to prevent duplicate transaction execution.

---

## 🛠 Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS, Lucide React, Context API |
| **Backend API** | Java 21, Spring Boot 3.3.5 (Modular Monolith), Spring Security, Spring Data JPA |
| **AI Microservice** | Python 3.11, FastAPI, Google Gemini 1.5 Pro & Flash, Pydantic v2, Uvicorn |
| **Database & Search** | PostgreSQL 16 + `pgvector` extension, Redis 7 (Alpine) |
| **Object Storage** | MinIO (local S3-compatible storage) / AWS S3 |
| **Database Migrations** | Flyway (Versioned migrations `V1` through `V10`) |
| **Observability** | Prometheus `/metrics`, OpenTelemetry tracing, RFC-7807 Problem Details |
| **Containerization** | Docker, Docker Compose, Multi-stage builds |

---

## 📂 Repository Structure

```text
Rentora/
├── docs/                             # Comprehensive specification and policy documents
│   ├── SRS.md                        # Master Software Requirements Specification (Source of Truth)
│   └── policies/                     # Platform terms, privacy, cancellation & damage policies
├── infra/                            # Infrastructure and container orchestration
│   ├── docker-compose.yml            # Complete multi-container orchestration
│   └── .env.example                  # Environment configuration template
├── rentora-backend/                  # Java 21 / Spring Boot 3.3.5 REST API backend
│   ├── src/main/java/com/rentora/    # Controllers, Services, Domain Entities, Repositories, DTOs
│   ├── src/main/resources/           # Flyway migrations (V1-V10), application YAML configurations
│   ├── pom.xml                       # Maven build and dependency configuration
│   └── Dockerfile                    # Multi-stage production container build
├── rentora-ai/                       # Python 3.11 / FastAPI AI Microservice
│   ├── app/                          # Agents, RAG pipeline, Vision inspectors, Safety guardrails
│   ├── eval/                         # Golden benchmark dataset and evaluation harness
│   ├── tests/                        # Pytest suite covering Slices 0 through 8 (55/55 passed)
│   ├── requirements.txt              # Python production dependencies
│   └── Dockerfile                    # Container definition for AI service
├── rentora-frontend/                 # React 18 / TypeScript SPA
│   ├── src/components/               # Reusable UI components (Modals, Navbars, Drawers, Widgets)
│   ├── src/pages/                    # Application views (Marketplace, Orders, Admin, Owner, Product)
│   ├── src/services/api.ts           # Centralized type-safe Axios/Fetch API client
│   ├── tailwind.config.js            # Design system palette and utility definitions
│   └── package.json                  # NPM packages and build scripts
└── README.md                         # Project documentation
```

---

## 🚀 Quick Start Guide

### Option A: Docker Compose (Recommended)

Run the entire platform (PostgreSQL, Redis, MinIO, Backend, AI Microservice, and Frontend) with a single command:

```bash
# 1. Clone the repository
git clone https://github.com/your-org/rentora.git
cd rentora

# 2. Configure environment variables
cp .env.example .env

# Optional: Set your GEMINI_API_KEY in .env for live AI features
# GEMINI_API_KEY=your_actual_key_here

# 3. Launch all containers
docker compose -f infra/docker-compose.yml up --build -d
```

#### Services Endpoints:
- **Web Frontend**: [http://localhost:5173](http://localhost:5173)
- **Backend API & Swagger UI**: [http://localhost:8080/swagger-ui.html](http://localhost:8080/swagger-ui.html)
- **Backend Health Check**: [http://localhost:8080/actuator/health](http://localhost:8080/actuator/health)
- **AI Microservice Health**: [http://localhost:8000/health](http://localhost:8000/health)
- **AI Microservice Swagger**: [http://localhost:8000/docs](http://localhost:8000/docs)
- **MinIO Storage Console**: [http://localhost:9001](http://localhost:9001) *(User: `rentora_minio`, Pass: `rentora_minio_secret`)*

---

### Option B: Local Native Development

#### 1. Prerequisites
- **Java**: OpenJDK 21
- **Node.js**: v18 or v20+ with npm
- **Python**: 3.11+
- **Docker**: For running PostgreSQL + pgvector, Redis, and MinIO locally

#### 2. Start Auxiliary Infrastructure
```bash
docker compose -f infra/docker-compose.yml up postgres redis minio minio-init -d
```

#### 3. Run Backend (`rentora-backend`)
```bash
cd rentora-backend
mvn clean spring-boot:run
```
*The Spring Boot service will automatically execute Flyway migrations V1 through V10.*

#### 4. Run AI Microservice (`rentora-ai`)
```bash
cd rentora-ai
python -m venv venv
# On Windows:
.\venv\Scripts\activate
# On Linux/macOS:
source venv/bin/activate

pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

#### 5. Run Frontend (`rentora-frontend`)
```bash
cd rentora-frontend
npm install
npm run dev
```

---

## 👥 Pre-Seeded Demo Personas

The system includes pre-configured demo credentials for immediate testing across all user roles:

| Role | Email | Password | Permissions & Capabilities |
| :--- | :--- | :--- | :--- |
| **Renter** | `renter@rentora.local` | `RentoraPass123!` | Search catalog, book items, checkout escrow, acknowledge pickup, leave reviews, file disputes |
| **Owner** | `owner@rentora.local` | `RentoraPass123!` | Create listings with AI assistance, block calendar dates, approve/decline requests, confirm return |
| **Admin** | `admin@rentora.local` | `RentoraAdmin123!` | Dispute resolution workbench, listing moderation, inspect audit logs, platform analytics |

---

## 🧩 Subsystem Breakdown

### 1. Backend Service (Spring Boot 3)
The backend modular monolith handles business logic, database transactions, state machines, and payment reconciliation:

- **Authentication & Security (`/api/v1/auth`, `/api/v1/users`)**: JWT issuance, rotating refresh tokens, RBAC, KYC identity verification.
- **Catalog & Inventory (`/api/v1/products`, `/api/v1/categories`)**: Product creation, availability ranges, city/neighborhood filtering, and multi-image uploads.
- **Bookings & Escrow (`/api/v1/bookings`, `/api/v1/orders`, `/api/v1/payments`)**: 
  - Atomically locks inventory rows (`SELECT FOR UPDATE`).
  - Pre-authorizes payments via Razorpay.
  - Releases security deposits upon verified return.
- **Trust & Dispute System (`/api/v1/reviews`, `/api/v1/disputes`, `/api/v1/notifications`)**:
  - Mutual reciprocal reviews with duplicate checks.
  - Deposit freeze during active disputes.
  - Notifications for transactional updates.
- **Admin Management (`/api/v1/admin`)**: Listing approvals/rejections, dispute resolution workbench, and GMV metrics calculation.

### 2. AI Microservice (FastAPI + Gemini)
The AI microservice coordinates intelligent search, condition verification, and drafting copilots across 9 production slices:

- **Slice 0 (Foundation)**: Resilient client adapters, health probes, and circuit breakers.
- **Slice 1 (Conversational Assistant)**: Intelligent chat agent with tool-calling capabilities.
- **Slice 2 (Hybrid RAG Search)**: Dense vector similarity (`pgvector`) + lexical BM25 matching.
- **Slice 3 (Dynamic Pricing Engine)**: Market pricing estimates based on replacement value and demand multipliers.
- **Slice 4 (Listing Copilot)**: Automated SEO title, description, and feature tag generator.
- **Slice 5 (Dispute Assistant)**: Automated risk scoring, evidence analysis, and advisory resolution proposals.
- **Slice 6 (Multimodal Vision)**: Computer vision condition inspection comparing check-in vs check-out photos.
- **Slice 7 (Trust & Fraud Guardrails)**: Prompt injection protection, PII redaction, and off-platform transaction detection.
- **Slice 8 (Production Observability & Golden Dataset)**: Prometheus `/metrics` exporter, OpenTelemetry traces, and evaluation harness benchmarked at 100% precision.

### 3. Frontend Application (React + Vite)
Responsive single-page application built with modern React patterns:

- **Interactive Marketplace**: Search filters, spatial distance radius selector, category chips, and price sliders.
- **Listing Wizard**: Step-by-step listing creation featuring AI title/description generation and smart pricing suggestions.
- **Order & Booking Dashboard**: Tabbed rental tracking, payment execution modal, pickup acknowledgments, and invoice generation.
- **Floating AI Drawer**: Contextual shopping assistant helping renters find equipment and clarify rental terms.
- **Notification Dropdown**: Real-time bell popover displaying unread status updates with one-click navigation.
- **Dispute & Review Modals**: In-context modals for submitting star ratings and filing formal claims with photo evidence.

---

## 📡 API Reference & Documentation

### Key REST Endpoints

#### Authentication & Users
- `POST /api/v1/auth/register` — Register new user account
- `POST /api/v1/auth/login` — Authenticate and receive JWT + refresh token
- `POST /api/v1/auth/refresh` — Rotate refresh token and obtain new access token
- `GET /api/v1/users/me` — Retrieve authenticated user profile and addresses

#### Catalog & Inventory
- `GET /api/v1/products` — Filter products by category, city, price, and availability
- `POST /api/v1/owner/products` — Create a new rental listing (`ROLE_OWNER`)
- `POST /api/v1/media/upload` — Upload product images to object storage

#### Bookings & Payments
- `POST /api/v1/bookings` — Create a rental booking hold
- `POST /api/v1/bookings/{id}/pay` — Initialize payment gateway escrow order
- `POST /api/v1/payments/webhook` — Idempotent webhook receiver for payment verification
- `POST /api/v1/bookings/{id}/handover` — Acknowledge pickup of rental item
- `POST /api/v1/bookings/{id}/return` — Confirm safe return and initiate deposit release

#### Trust & Disputes
- `POST /api/v1/reviews` — Submit a verified rental review
- `GET /api/v1/reviews/products/{id}` — Fetch product reviews and aggregate score
- `POST /api/v1/disputes` — File a formal dispute on a booking
- `POST /api/v1/admin/disputes/{id}/resolve` — Admin resolution with deposit adjustment (`ROLE_ADMIN`)

#### AI Endpoints
- `POST /api/v1/ai/chat` — Context-grounded conversational search
- `POST /api/v1/ai/pricing/estimate` — Algorithmic dynamic price recommendation
- `POST /api/v1/ai/listing/generate` — Generate title, description, and tags from attributes
- `POST /api/v1/ai/vision/inspect` — Multimodal pre/post rental damage analysis
- `GET /metrics` — Prometheus metrics export

Full interactive documentation is accessible at `/swagger-ui.html` on the backend and `/docs` on the AI service.

---

## 🧪 Testing & Quality Assurance

### 1. AI Microservice Test Suite
The AI microservice includes comprehensive unit and integration tests across all 9 architectural slices:

```bash
cd rentora-ai
pytest tests/ -v
```
*Current test suite: **55 passed** across all slices.*

### 2. Golden Evaluation Benchmark
Rentora includes an automated evaluation harness testing retrieval precision and intent extraction against verified catalog scenarios:

```bash
cd rentora-ai
python -m eval.runner
```
*Benchmark result: **100% accuracy (12/12 test scenarios passed)**.*

### 3. Frontend Type Safety & Production Build
Verify TypeScript compilation and package bundling:

```bash
cd rentora-frontend
npm run build
```
*Result: Zero TypeScript errors, production assets bundled cleanly.*

---

## ⚙️ Environment Configuration

Refer to [.env.example](.env.example) for the complete list of environment variables:

| Variable | Description | Default / Example |
| :--- | :--- | :--- |
| `POSTGRES_DB` | PostgreSQL database name | `rentora` |
| `POSTGRES_USER` | Database user username | `rentora` |
| `POSTGRES_PASSWORD` | Database user password | `rentora_secret` |
| `POSTGRES_PORT` | PostgreSQL exposed port | `5432` |
| `REDIS_PORT` | Redis cache port | `6379` |
| `MINIO_PORT` | MinIO S3 API port | `9000` |
| `MINIO_CONSOLE_PORT` | MinIO web management console | `9001` |
| `BACKEND_PORT` | Spring Boot server port | `8080` |
| `JWT_SECRET` | 256-bit cryptographic signing secret | *Configured in `.env`* |
| `AI_PORT` | FastAPI AI microservice port | `8000` |
| `GEMINI_API_KEY` | Google Gemini API key | `AIzaSy...` |
| `FRONTEND_PORT` | Frontend dev/preview port | `5173` |
| `VITE_API_URL` | Frontend target API base URL | `http://localhost:8080/api/v1` |

---

## 🎨 Design System & UI Palette

Rentora follows a cohesive, accessible (WCAG 2.2 AA compliant), mobile-first design language built with **Inter** typography:

| Color Token | Hex Code | Visual Sample | Usage |
| :--- | :--- | :--- | :--- |
| **Midnight** | `#171A2F` | `■` | Primary text, headings, dark surfaces |
| **Indigo** | `#5B5FEF` | `■` | Primary brand accent, CTA buttons, active links |
| **Teal** | `#22C7B8` | `■` | Success indicators, verified badges, deposit safety |
| **Lavender** | `#B9B7FF` | `■` | Accent highlights, secondary chip backgrounds |
| **Cloud** | `#F5F6FC` | `■` | Primary background, neutral surface containers |
| **White** | `#FFFFFF` | `■` | Card backgrounds, elevated modals, dialogs |
| **Slate** | `#697087` | `■` | Secondary body text, timestamps, subtle borders |
| **Amber** | `#F3B95F` | `■` | Warnings, pending holds, escrow alerts |
| **Coral** | `#E66B70` | `■` | Critical errors, dispute alerts, cancellation actions |

---

## 📜 License & Compliance

Rentora is proprietary software developed in compliance with local P2P rental regulations, digital contract guidelines, and data protection standards. All rights reserved.
