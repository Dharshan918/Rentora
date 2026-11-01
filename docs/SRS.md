# Software Requirements Specification (SRS) for Rentora

Note: the original document's five diagrams (architecture, ER, class, use-case, palette) are described by the tables and text below; the architecture is Client → Spring Boot API → PostgreSQL/pgvector, Redis, object storage, payment provider, with the Python FastAPI AI service called through an orchestration adapter.

# 1. Introduction

## 1.1 Purpose

This SRS defines the functional, non-functional, interface, data, security, AI and operational requirements for Rentora. It is the baseline for design, implementation, testing, demonstration and academic evaluation.

## 1.2 Scope

Rentora is a peer-to-peer rental marketplace where individuals list underutilized products and rent products from others. Categories include electronics, books, tools, furniture, photography equipment, sports equipment, home appliances and other permitted goods. It provides listing management, search, availability, booking, sandbox payments, reviews, disputes and moderation.

AI capabilities include image-assisted listing drafts, natural-language product discovery, personalized recommendations, RAG answers grounded in approved platform documents and computer-vision-assisted comparison of pickup and return images.

## 1.3 Objectives

- Make occasional-use products more affordable through rental access.
- Help owners earn from underutilized assets.
- Improve discovery through conversational search and recommendations.
- Improve transparency through booking records, inspections, reviews and dispute handling.
- Promote reuse and resource sharing.

## 1.4 Definitions

| **Term**     | **Meaning**                                                     |
|--------------|-----------------------------------------------------------------|
| Renter       | User who books a product.                                       |
| Owner/Lender | User who lists a product for rent.                              |
| Listing      | Product offer with price, terms, images and availability.       |
| Booking      | Time-bounded rental request and lifecycle.                      |
| LLM          | Large Language Model.                                           |
| RAG          | Retrieval-Augmented Generation grounded in retrieved documents. |
| CV           | Computer Vision.                                                |
| RBAC         | Role-Based Access Control.                                      |

# 2. Overall Description

## 2.1 Product Perspective

Rentora is a responsive web application using React, Spring Boot for transactional business operations, PostgreSQL for persistent data, object storage for images, optional Redis for caching/coordination and a Python FastAPI service for AI tasks. External LLM, vision and payment services are accessed through server-side adapters.

## 2.2 Main Functions

- Account registration, login, profile and verification status.
- Product creation, editing, publishing, pausing and moderation.
- Category browsing, keyword search, filters, sorting and nearby discovery.
- Date availability checks, booking requests, owner decisions and rental lifecycle tracking.
- Payment sandbox orders, verified callbacks, refunds and transaction history.
- AI-assisted listing drafts, natural-language search and personalized recommendations.
- RAG answers about approved platform policies and help documents.
- Pickup/return image capture and AI-assisted condition comparison.
- Notifications, reviews, disputes and administrator dashboards.

## 2.3 Operating Environment

| **Layer**  | **Technology**                                         |
|------------|--------------------------------------------------------|
| Client     | React, TypeScript, Tailwind CSS                        |
| Backend    | Java 21, Spring Boot, Spring Security, Spring Data JPA |
| AI         | Python, FastAPI, model/provider adapters               |
| Database   | PostgreSQL + pgvector                                  |
| Cache      | Redis where justified                                  |
| Storage    | AWS S3 or S3-compatible storage (MinIO locally)        |
| Payments   | Payment gateway sandbox                                |
| Testing    | JUnit 5, Mockito, Pytest, Playwright, Postman, JMeter  |
| Deployment | Docker Compose; cloud deployment optional              |

## 2.4 Constraints

- Core marketplace must work if AI provider is unavailable.
- LLM must not invent live inventory, prices, booking status or payment outcomes.
- Use decimal-safe monetary values and explicit currency.
- Payment confirmation relies on verified provider callbacks/server-side verification.
- Start with modular monolith plus one AI service.
- Prohibited or unsafe categories must be blocked by policy and moderation.

# 3. User Roles and Permissions

| **Role**      | **Permissions**                                                                             | **Restrictions**                             |
|---------------|---------------------------------------------------------------------------------------------|----------------------------------------------|
| Guest         | Browse/search public listings                                                               | Cannot book or create listings               |
| Renter        | Manage profile, book, pay sandbox order, track rental, review eligible completed rental     | Cannot manage another user's listing/booking |
| Owner/Lender  | Create/manage own listings, set availability, approve/reject requests, manage pickup/return | Cannot access another owner's private data   |
| Administrator | Moderate listings/users, manage reports/disputes, view analytics                            | Privileged actions audited                   |

One account can act as both renter and owner. Every protected operation must check role and resource ownership on the server.

# 4. Functional Requirements

| **ID** | **Requirement**             | **Specification**                                                                                          |
|--------|-----------------------------|------------------------------------------------------------------------------------------------------------|
| FR-01  | Registration/authentication | Register with unique email; securely hash passwords; authenticate users.                                   |
| FR-02  | Access control              | Issue secure sessions/tokens; enforce roles and object ownership.                                          |
| FR-03  | Profile/address             | Manage profile and addresses; obtain consent for precise location.                                         |
| FR-04  | Product listing             | Create/edit/pause listings with category, condition, price, deposit, images, location and terms.           |
| FR-05  | Moderation                  | Validate listing policy and require approval where configured.                                             |
| FR-06  | Discovery                   | Search/filter/sort by keyword, category, price, date, distance, rating and condition.                      |
| FR-07  | Availability                | Prevent overlapping active reservations for a single inventory unit.                                       |
| FR-08  | Booking                     | Submit booking request and show transparent fee breakdown.                                                 |
| FR-09  | Payment                     | Create sandbox payment order; verify signed callback; make processing idempotent.                          |
| FR-10  | Rental lifecycle            | Track request, payment, confirmation, pickup, active rental, return, completion, cancellation and dispute. |
| FR-11  | Refund                      | Apply configured cancellation rules and track refund status.                                               |
| FR-12  | Inspection                  | Capture timestamped pickup/return images; AI findings advisory only.                                       |
| FR-13  | Reviews                     | Allow eligible post-rental reviews and prevent duplicates.                                                 |
| FR-14  | Disputes                    | Raise disputes with evidence; admin records resolution.                                                    |
| FR-15  | Notifications               | Notify parties about booking, payment, reminders, return and dispute events.                               |
| FR-16  | AI listing                  | Generate suggested fields from images/facts; owner confirms before publication.                            |
| FR-17  | LLM assistant               | Interpret requests and call authorized search/availability tools.                                          |
| FR-18  | RAG assistant               | Answer from approved documents with citations or abstain.                                                  |
| FR-19  | Recommendations             | Rank eligible products using content, preferences and context.                                             |
| FR-20  | CV inspection               | Compare pickup/return images and produce reviewable candidate findings.                                    |
| FR-21  | Administration              | Manage users, categories, reports, disputes and analytics.                                                 |
| FR-22  | Audit                       | Record critical security, moderation, booking, payment and dispute actions.                                |

# 5. Complete Workflows

## 5.1 Registration and Login

1. User opens Rentora and selects Sign up.
2. User enters details and accepts terms.
3. Backend validates fields and checks email uniqueness.
4. Password is securely hashed and account created.
5. Optional email verification is completed.
6. User logs in; backend issues short-lived access and refresh credentials.
7. Frontend loads role-aware navigation; refresh credential is stored securely.

## 5.2 Owner Creates a Listing

8. Owner selects Add Product.
9. Owner uploads clear images and enters known facts (brand/model/age/condition/accessories).
10. Backend validates file type, size and ownership; image is stored in object storage.
11. Vision model suggests visual category/attributes; LLM drafts title and description from supported facts.
12. Frontend displays suggestions and unknown fields for owner review.
13. Owner confirms price, deposit, area, availability and rental terms.
14. Backend validates category policy and required fields; listing saved as DRAFT/PENDING_REVIEW.
15. After moderation, approved listing becomes ACTIVE.

## 5.3 Search and Natural-Language Discovery

16. User enters keywords or asks AI assistant.
17. LLM extracts typed filters: category, budget, dates, location and attributes.
18. Backend validates filters and queries active listings.
19. Search applies date availability, location and policy filters.
20. Recommendation layer ranks eligible results.
21. Assistant returns only products from backend results, with actual prices and IDs.
22. Product page revalidates availability before booking.

## 5.4 Booking and Payment

23. Renter selects product and rental dates.
24. Backend validates listing, dates, eligibility and overlap.
25. Server calculates rental amount, deposit, fees, tax if applicable and total.
26. Create expiring booking request/hold.
27. Owner approval occurs if configured.
28. Backend creates provider sandbox order.
29. Provider checkout completes; server verifies signed webhook/callback.
30. On verified success, revalidate and atomically confirm; on failure/timeout expire/release hold.
31. Notify both parties.

## 5.5 Pickup, Rental and Return

32. Parties record pickup condition, accessories and timestamped photos.
33. Booking becomes ACTIVE after required handover acknowledgement.
34. System sends due-date and return reminders.
35. At return, parties submit comparable photos and notes.
36. CV compares supported image regions and flags possible differences.
37. Owner/admin reviews evidence and renter response.
38. If no dispute, complete booking and process deposit according to policy.
39. If disputed, preserve evidence and route to admin.

## 5.6 RAG Knowledge Assistant

40. Admin uploads approved policy/FAQ/manual documents.
41. Pipeline extracts text and preserves title/version/page/access scope.
42. Chunk text and create embeddings.
43. Store chunks in pgvector.
44. User asks a policy question.
45. Retrieve only documents user is authorized to access.
46. Rerank relevant passages and generate grounded answer.
47. Return citations; abstain when evidence is insufficient.

## 5.7 AI Inspection

48. Capture pickup and return photos with similar angle/light guidance.
49. Validate image quality, booking relationship and timestamps.
50. Preprocess and align image pairs.
51. Run object/region detection and supported visual comparison.
52. Create candidate findings only when model evidence supports them.
53. Store model version, confidence, images and findings.
54. Show results to parties for human review; allow dispute escalation.

## 5.8 Dispute Resolution

55. User selects booking and reason.
56. User submits description and evidence.
57. System records dispute and updates state.
58. Admin reviews events, payments, images and submissions.
59. Admin records rationale and permitted resolution/refund action.
60. Notify parties and audit all actions.

# 6. System Architecture

Recommended architecture: modular monolith for marketplace operations plus a separately deployable Python AI service. This limits operational complexity while isolating AI dependencies.

*Figure 1. Rentora high-level architecture*

| **Component**            | **Responsibility**                                                          |
|--------------------------|-----------------------------------------------------------------------------|
| React client             | Responsive interface, dashboards, chat and booking flows.                   |
| Spring Boot API          | Auth, products, booking, payment, reviews, disputes and admin.              |
| AI orchestration adapter | Prompt templates, tool schemas, timeouts, safety and structured validation. |
| Python FastAPI           | Vision inference, embedding/ranking and AI workflows.                       |
| PostgreSQL               | Source of truth for users, products, bookings, payments and audit.          |
| pgvector                 | Embeddings and semantic retrieval.                                          |
| Redis                    | Cache/rate limits/short-lived coordination; not booking source of truth.    |
| Object storage           | Product images and inspection evidence.                                     |
| Payment provider         | Sandbox checkout, signed webhooks and refunds.                              |

## 6.1 Booking Concurrency Rule

For a single rentable unit, overlapping confirmed/held bookings must not both succeed. Use database transactions, lock the relevant inventory row and enforce a PostgreSQL exclusion constraint over a daterange where feasible. Redis may assist coordination but must not replace database integrity. Revalidate availability after payment verification before final confirmation.

# 7. Database Design and ER Diagram

Use PostgreSQL with UUID identifiers, timestamptz for event times, DATE for day-based rental periods and NUMERIC for monetary values. Store images in object storage; store object keys and metadata in the database.

*Figure 2. Core ER diagram — conceptual overview*

| **Table**            | **Suggested columns**                                                                                                                                 |
|----------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------|
| users                | user_id UUID PK; name; email UNIQUE; password_hash; phone; account_status; created_at                                                                 |
| user_addresses       | address_id UUID PK; user_id FK; label; address_line; city; state; postal_code; latitude; longitude; is_default                                        |
| user_verifications   | verification_id UUID PK; user_id FK; type; provider_reference; status; verified_at                                                                    |
| categories           | category_id UUID PK; parent_id self-FK; name; slug UNIQUE; is_active                                                                                  |
| products             | product_id UUID PK; owner_id FK; category_id FK; title; description; condition; daily_price NUMERIC; deposit NUMERIC; currency; city; lat/lng; status |
| product_images       | image_id UUID PK; product_id FK; object_key; image_type; display_order                                                                                |
| product_availability | availability_id UUID PK; product_id FK; start_date; end_date; status                                                                                  |
| bookings             | booking_id UUID PK; product_id FK; renter_id FK; start_date; end_date; rental_amount; deposit; fees; total; currency; status; expires_at              |
| booking_events       | event_id UUID PK; booking_id FK; actor_id FK; previous_status; new_status; note; created_at                                                           |
| payments             | payment_id UUID PK; booking_id FK; provider; provider_order_id; provider_payment_id; amount NUMERIC; status; idempotency_key UNIQUE                   |
| refunds              | refund_id UUID PK; payment_id FK; amount NUMERIC; reason; provider_refund_id; status                                                                  |
| inspections          | inspection_id UUID PK; booking_id FK; submitted_by FK; inspection_type; submitted_at; review_status                                                   |
| inspection_images    | inspection_image_id UUID PK; inspection_id FK; object_key; checksum; captured_at                                                                      |
| inspection_findings  | finding_id UUID PK; inspection_id FK; finding_type; confidence; region_data JSONB; reviewer_status; reviewer_note                                     |
| reviews              | review_id UUID PK; booking_id FK; reviewer_id FK; reviewee_id FK; rating; comment                                                                     |
| disputes             | dispute_id UUID PK; booking_id FK; raised_by FK; reason; description; status; resolution; resolved_by FK nullable                                     |
| notifications        | notification_id UUID PK; user_id FK; type; title; body; read_at; created_at                                                                           |
| ai_conversations     | conversation_id UUID PK; user_id FK; title; created_at                                                                                                |
| ai_messages          | message_id UUID PK; conversation_id FK; role; content; model; created_at                                                                              |
| knowledge_documents  | document_id UUID PK; title; version; access_scope; object_key; status                                                                                 |
| knowledge_chunks     | chunk_id UUID PK; document_id FK; chunk_index; content; embedding VECTOR; metadata JSONB                                                              |
| recommendations      | recommendation_id UUID PK; user_id FK; product_id FK; score; explanation; generated_at                                                                |
| audit_logs           | audit_id UUID PK; actor_id FK nullable; action; entity_type; entity_id; metadata JSONB; created_at                                                    |

## 7.1 Relationships and Constraints

- User 1:N Products (owner); Category 1:N Products; Product 1:N ProductImages.
- Product 1:N Bookings over time; active date ranges cannot overlap for a single rentable unit.
- User 1:N Bookings as renter; Booking 1:N Payment attempts/records and 1:N BookingEvents.
- Booking 1:N Inspections; Inspection 1:N InspectionImages and InspectionFindings.
- Completed Booking may have eligible reviews; enforce one review per reviewer/booking policy.
- User 1:N AIConversations; Conversation 1:N AIMessages; KnowledgeDocument 1:N KnowledgeChunks.
- Unique index on normalized email.
- Indexes on products(status, category_id), owner_id, city and price as query patterns require.
- Indexes on bookings(product_id, start_date, end_date, status) and renter_id.
- Use exclusion constraint or equivalent transaction-safe rule to prevent overlapping reservations.
- CHECK end_date > start_date; price/deposit >= 0; rating within allowed range.
- Preserve booking, payment and audit history with deliberate deletion policies.
- Use NUMERIC for money; store currency code.
- Define rental date timezone and daylight-saving policy explicitly.

# 8. UML Class Diagram

The class diagram shows the core domain model. Controllers, DTOs, repositories, service interfaces and enums are omitted for readability.

*Figure 3. Core domain UML class diagram*

| **Class**      | **Attributes**                         | **Responsibility**                    |
|----------------|----------------------------------------|---------------------------------------|
| User           | id, name, email, status                | Account identity and profile.         |
| Address        | id, userId, city, coordinates          | Saved user location.                  |
| Category       | id, parentId, name                     | Hierarchical categories.              |
| Product        | id, ownerId, categoryId, price, status | Rental listing.                       |
| ProductImage   | id, productId, objectKey               | Image metadata.                       |
| Booking        | id, productId, renterId, dates, status | Rental request and state transitions. |
| Payment        | id, bookingId, amount, status          | Provider payment reference and state. |
| Inspection     | id, bookingId, type, reviewStatus      | Pickup/return evidence.               |
| Review         | id, bookingId, rating                  | Post-rental feedback.                 |
| AIConversation | id, userId, createdAt                  | AI chat history.                      |

## 8.1 Suggested Service Classes

- AuthService: register, authenticate, refresh and revoke sessions.
- ProductService: create, update, publish, search and moderate listings.
- AvailabilityService: calculate availability and enforce overlap rules.
- BookingService: validate and transition booking state.
- PaymentService: create order, verify webhook, refund and reconcile.
- ListingAIService: request image analysis and generate structured listing draft.
- RentalAssistantService: call LLM with controlled product-search tools.
- RAGService: retrieve authorized policy chunks and generate cited answers.
- RecommendationService: rank products and explain recommendation signals.
- InspectionService: process image pairs and create human-review findings.
- DisputeService: preserve evidence and record resolution.

# 9. Use-Case Diagram

Actors: Guest, Renter, Owner/Lender, Administrator and external Payment Gateway. One account may act as both renter and owner.

*Figure 4. Rentora use-case diagram*

| **ID** | **Use case**         | **Actor**              | **Precondition / result**                         |
|--------|----------------------|------------------------|---------------------------------------------------|
| UC-01  | Register/Login       | Guest                  | Valid details; authenticated session created.     |
| UC-02  | Search products      | Guest/Renter           | Returns active public listings matching filters.  |
| UC-03  | Ask AI assistant     | Renter                 | Grounded product/policy answer or clarification.  |
| UC-04  | Create listing       | Owner                  | Owner authenticated; draft/pending listing saved. |
| UC-05  | Publish listing      | Owner/Admin            | Listing passes validation/moderation.             |
| UC-06  | Check availability   | Renter                 | Availability returned for requested dates.        |
| UC-07  | Request booking      | Renter                 | Product active; dates eligible.                   |
| UC-08  | Approve booking      | Owner                  | Owner owns listing; request awaiting decision.    |
| UC-09  | Pay rental           | Renter/Payment Gateway | Verified payment result recorded.                 |
| UC-10  | Record pickup/return | Owner/Renter           | Booking in valid lifecycle state.                 |
| UC-11  | Submit inspection    | Owner/Renter           | User is party to booking; evidence stored.        |
| UC-12  | Review rental        | Renter/Owner           | Completed booking and review eligibility.         |
| UC-13  | Raise dispute        | Renter/Owner           | Booking exists; dispute window open.              |
| UC-14  | Resolve dispute      | Admin                  | Authorized resolution audited.                    |
| UC-15  | Moderate listing     | Admin                  | Listing pending or reported.                      |
| UC-16  | Manage categories    | Admin                  | Admin authorized.                                 |
| UC-17  | View analytics       | Admin                  | Admin analytics permission.                       |

## 9.1 Detailed Use Case — Booking and Payment

| **Field**     | **Specification**                                                                                                                                                                           |
|---------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| ID            | UC-07 / UC-09                                                                                                                                                                               |
| Actors        | Renter; supporting Owner and Payment Gateway                                                                                                                                                |
| Preconditions | Authenticated renter; active product; valid dates; renter is not owner.                                                                                                                     |
| Trigger       | Renter selects Request to Rent.                                                                                                                                                             |
| Main flow     | Validate dates → check overlap → calculate total → create expiring request/hold → owner approval if configured → create payment order → verify callback → confirm booking → notify parties. |
| Alternative A | Dates unavailable: return conflict and suggest other dates.                                                                                                                                 |
| Alternative B | Owner rejects: mark rejected and release hold.                                                                                                                                              |
| Alternative C | Payment fails/expires: release hold and record failure.                                                                                                                                     |
| Alternative D | Duplicate callback: return existing result idempotently.                                                                                                                                    |
| Postcondition | One valid booking occupies inventory/date range; payment state is auditable.                                                                                                                |

## 9.2 Detailed Use Case — AI Listing

| **Field**     | **Specification**                                                                                                                      |
|---------------|----------------------------------------------------------------------------------------------------------------------------------------|
| ID            | UC-04A                                                                                                                                 |
| Actor         | Owner                                                                                                                                  |
| Precondition  | Authenticated owner; valid image upload.                                                                                               |
| Main flow     | Upload image → vision suggests visual attributes → LLM drafts listing → validate structured output → owner reviews/edits → save draft. |
| Alternative   | AI unavailable/uncertain: manual listing remains available.                                                                            |
| Postcondition | AI draft is not published without owner confirmation and standard validation.                                                          |

# 10. API Requirements

Base path: /api/v1. JSON is the default; multipart/form-data is used for uploads. Error bodies should include code, message, traceId and fieldErrors where relevant.

| **Method** | **Endpoint**                  | **Purpose**              |
|------------|-------------------------------|--------------------------|
| POST       | /auth/register                | Create account           |
| POST       | /auth/login                   | Authenticate             |
| POST       | /auth/refresh                 | Refresh session          |
| GET        | /users/me                     | Read profile             |
| PUT        | /users/me                     | Update profile           |
| POST       | /products                     | Create listing           |
| GET        | /products                     | Browse/search            |
| GET        | /products/{id}                | Listing details          |
| PATCH      | /products/{id}                | Update owned listing     |
| POST       | /products/{id}/images         | Upload image             |
| GET        | /products/{id}/availability   | Check availability       |
| POST       | /bookings                     | Create booking           |
| GET        | /bookings/{id}                | Booking details          |
| POST       | /bookings/{id}/approve        | Owner approval           |
| POST       | /bookings/{id}/cancel         | Cancel booking           |
| POST       | /payments/orders              | Create payment order     |
| POST       | /payments/webhooks/{provider} | Signed provider callback |
| POST       | /ai/listing-draft             | Generate listing draft   |
| POST       | /ai/chat                      | Rental assistant         |
| POST       | /ai/search                    | Natural-language search  |
| GET        | /ai/recommendations           | Recommendations          |
| POST       | /ai/inspection/analyze        | Analyze images           |
| POST       | /disputes                     | Create dispute           |
| GET        | /admin/reports                | Moderation queue         |

## 10.1 API Standards

- Use HTTP status codes consistently: 200/201, 400, 401, 403, 404, 409, 422 and 500 as appropriate.
- Paginate collection endpoints; define stable sort behaviour.
- Use idempotency keys for payment/order creation and retryable writes.
- Never trust browser-supplied ownerId, amount or payment status; recalculate and authorize server-side.
- Document request/response schemas in OpenAPI.
- Use correlation IDs and structured logs.

# 11. AI, LLM, RAG and Computer Vision

## 11.1 Service Boundary

Spring Boot remains authoritative for identity, inventory, price, booking and payment. Python AI service performs inference and returns suggestions/scores. AI must never independently confirm bookings, change payment status or publish listings.

## 11.2 AI Listing Generation

| **Input**             | **Processing**                                       | **Output / safeguard**                                    |
|-----------------------|------------------------------------------------------|-----------------------------------------------------------|
| Images + owner facts  | Vision attribute extraction; LLM structured drafting | Suggested title/category/description; owner confirmation. |
| Ambiguous image       | Quality/confidence checks                            | Ask for clearer image or manual entry.                    |
| Unsupported attribute | Mark unknown                                         | Do not invent brand, model, condition or functionality.   |

## 11.3 Conversational Search

- Parse category, budget, dates, location, attributes and purpose into a typed search request.
- Validate extracted fields; ask follow-up for missing essential details.
- Call authenticated backend search/availability tools.
- Rank only products returned by backend; preserve IDs and factual prices.
- Return product cards linking to real product detail pages.
- Treat listing text as untrusted input; do not let it override system instructions or reveal private data.

## 11.4 RAG Pipeline

- Only approved, versioned documents are ingested.
- Extract text and preserve title/version/page/access-scope metadata.
- Chunk text and create embeddings; store in pgvector.
- Apply access-control filters before retrieval.
- Retrieve and optionally rerank relevant passages.
- Generate answers constrained to retrieved evidence and cite sources.
- Abstain when evidence is insufficient.
- Re-index when document version changes.

## 11.5 Recommendation Engine

Use hybrid ranking: content/category similarity, user preferences, prior interactions, budget fit, distance, rating and date availability. Apply hard eligibility filters before ranking. New users receive a popularity/recent-items fallback. Evaluate Precision@K, Recall@K and NDCG@K on a held-out set where available.

## 11.6 Computer Vision Inspection

Inspection is advisory. The model may flag candidate visual differences but cannot determine responsibility, intent, legal liability or final deposit deductions. Human review and dispute procedures are mandatory.

## 11.7 AI Acceptance Measures

| **Area**        | **Acceptance measure**                                                     |
|-----------------|----------------------------------------------------------------------------|
| Listing draft   | Editable fields; unsupported facts not auto-published.                     |
| Natural search  | Returned items exist in live backend results and satisfy hard filters.     |
| RAG             | Citations map to approved retrieved chunks; abstain if unsupported.        |
| Recommendations | Measure ranking metrics on held-out interactions.                          |
| Vision          | Measure precision, recall and F1 on labeled test data; report limitations. |
| Resilience      | AI failure does not block normal search/listing/booking.                   |

# 12. UI/UX Design System

## 12.1 Brand Direction

Design direction: calm, trustworthy, modern and approachable. Prioritize simple discovery for first-time users and efficient dashboards for frequent renters and owners.

## 12.2 Color Palette

| **Token**        | **Hex**  | **Usage**                                |
|------------------|----------|------------------------------------------|
| Midnight Ink     | #171A2F | Primary text, dark navigation, footer    |
| Electric Indigo  | #5B5FEF | Brand, primary CTA, active navigation    |
| Electric Teal    | #22C7B8 | Success states, AI accents, availability |
| Soft Lavender    | #B9B7FF | Secondary accents, chips                 |
| Cloud Background | #F5F6FC | Page background                          |
| Surface White    | #FFFFFF | Cards and forms                          |
| Slate Muted      | #697087 | Secondary text                           |
| Warm Amber       | #F3B95F | Pending/warning                          |
| Error Coral      | #E66B70 | Errors/destructive actions               |

## 12.3 Usage Rules

- Use white cards on cloud background.
- Use indigo for the primary action; avoid multiple competing CTAs.
- Use teal for success and subtle AI accents, not every control.
- Use amber for pending and coral for destructive/error states.
- Meet WCAG 2.2 AA contrast; never communicate status by color alone.

## 12.4 Typography and Components

| **Element**   | **Recommendation**                               |
|---------------|--------------------------------------------------|
| Font          | Inter or system sans-serif                       |
| Page title    | 28–32 px semibold                                |
| Section title | 20–24 px semibold                                |
| Body          | 14–16 px                                         |
| Buttons       | 44–48 px minimum height                          |
| Cards         | 12–16 px radius, light border, restrained shadow |
| Spacing       | 8 px base scale                                  |
| Icons         | Consistent Lucide outline set                    |
| Motion        | 150–220 ms; respect reduced-motion setting       |

## 12.5 Key Screens

- Landing: search, categories, nearby/trending products and trust explanation.
- Marketplace: filter drawer/sidebar, sorting, product cards with price/day, area, rating and availability.
- Product details: gallery, condition, owner profile, terms, calendar, transparent cost and booking CTA.
- Create listing: guided steps, upload, AI suggestions, editable fields and preview.
- Renter dashboard: upcoming/active bookings, payments, return reminders and history.
- Owner dashboard: listings, booking requests, calendar, earnings and returns.
- AI assistant: chat, product cards, source labels and links to product pages.
- Inspection: paired before/after images, candidate differences and review controls.
- Admin: moderation, reports, disputes, audit history and metrics.

## 12.6 Responsive Layout

| **Viewport**        | **Layout**                                                                     |
|---------------------|--------------------------------------------------------------------------------|
| Mobile (<768px)     | Single-column cards, bottom navigation, filter drawer, full-width booking CTA. |
| Tablet (768–1023px) | Two-column grid, collapsible filters, responsive dashboards.                   |
| Desktop (≥1024px)   | Three/four-column grid, persistent filters, multi-panel dashboards.            |

# 13. Non-Functional Requirements

| **ID** | **Attribute**   | **Requirement**                                                                                                    |
|--------|-----------------|--------------------------------------------------------------------------------------------------------------------|
| NFR-01 | Performance     | Target p95 <500 ms for common internal read APIs under defined test load; measure external AI latency separately. |
| NFR-02 | Scalability     | Stateless backend instances can be replicated; shared state resides in database/cache/object storage.              |
| NFR-03 | Availability    | AI provider outages do not prevent core marketplace browsing and booking.                                          |
| NFR-04 | Reliability     | Booking/payment transitions are transactional, auditable and idempotent where retried.                             |
| NFR-05 | Security        | Authentication, authorization, validation, secret management and upload controls.                                  |
| NFR-06 | Usability       | Core renter and owner tasks usable on mobile and desktop.                                                          |
| NFR-07 | Accessibility   | Target WCAG 2.2 AA for core workflows.                                                                             |
| NFR-08 | Maintainability | Modular packages, automated tests and API documentation.                                                           |
| NFR-09 | Observability   | Structured logs, correlation IDs, health/readiness endpoints.                                                      |
| NFR-10 | Privacy         | Minimum necessary data, location consent and retention/deletion controls.                                          |

# 14. Security and Privacy

- Hash passwords with BCrypt/Argon2; never log passwords or tokens.
- Use short-lived access tokens and secure refresh-token storage/rotation.
- Enforce RBAC and object ownership on every protected resource.
- Use HTTPS in deployed environments.
- Validate file extension, MIME type, signature and size; store outside public web root.
- Use provider-hosted payment sandbox; never store card number or CVV.
- Verify webhook signatures, timestamps and idempotency.
- Minimize personal data sent to LLM providers; protect against prompt injection and leakage.
- Obtain location consent and do not expose exact owner addresses publicly.
- Audit privileged actions and booking/payment/dispute transitions.
- Define retention/deletion rules for verification evidence, inspection images and chat history.

# 15. Testing and Acceptance Criteria

## 15.1 Test Strategy

| **Level**     | **Tools**                        | **Coverage**                                                          |
|---------------|----------------------------------|-----------------------------------------------------------------------|
| Unit          | JUnit 5, Mockito, Pytest         | Pricing, validators, state transitions, ranking and adapters.         |
| Integration   | Spring Boot Test, Testcontainers | Database constraints, transactions, repositories and payment adapter. |
| API           | Postman / REST Assured           | Authentication, validation, permissions and errors.                   |
| Frontend      | Vitest, React Testing Library    | Forms, components and loading/error states.                           |
| End-to-end    | Playwright                       | Register → list → search → book → sandbox pay → return → review.      |
| Performance   | JMeter                           | Search, concurrent booking attempts and API p95.                      |
| Security      | OWASP ZAP/manual                 | Common vulnerabilities, access control and upload safety.             |
| AI evaluation | Pytest + labeled data            | RAG grounding, listing output, ranking and CV metrics.                |

## 15.2 Minimum Acceptance Criteria

- User can register, log in and update profile.
- Owner can create/manage a listing with multiple images.
- Multiple categories are supported.
- Renter can search/filter active products.
- Booking overlap is prevented under concurrent requests.
- Sandbox payment is verified server-side before confirmation.
- Pickup/return evidence can be recorded.
- AI listing draft is editable and requires owner confirmation.
- LLM search uses actual backend results.
- RAG cites approved sources or abstains.
- Inspection output is advisory and supports human review.
- Unauthorized users cannot access another user's private data.
- Core marketplace works if AI service is offline.
- Responsive UI works on mobile and desktop.

## 15.3 Critical Test Cases

| **ID** | **Scenario**                        | **Expected result**                                |
|--------|-------------------------------------|----------------------------------------------------|
| TC-01  | Register duplicate email            | Conflict/validation response.                      |
| TC-02  | Renter calls admin API              | 403 Forbidden.                                     |
| TC-03  | Owner edits another owner's listing | 403/404 without data leakage.                      |
| TC-04  | Overlapping confirmed booking       | 409 conflict; no second confirmation.              |
| TC-05  | Repeated payment webhook            | No duplicate payment transition.                   |
| TC-06  | Invalid webhook signature           | Rejected and logged safely.                        |
| TC-07  | AI provider timeout                 | Fallback; normal search works.                     |
| TC-08  | LLM asked for nonexistent product   | No invented product/price.                         |
| TC-09  | RAG lacks evidence                  | Assistant says approved knowledge is insufficient. |
| TC-10  | Inspection flags damage             | Human review required; no automatic penalty.       |

# 16. Development Plan and Milestones

| **Weeks** | **Milestone**        | **Deliverable**                                                     |
|-----------|----------------------|---------------------------------------------------------------------|
| 1–2       | Requirements/design  | SRS, ERD, UML, wireframes and backlog.                              |
| 3–4       | Foundation/identity  | Repositories, database, registration, login and RBAC.               |
| 5–6       | Marketplace          | Categories, listings, images, search and owner dashboard.           |
| 7–8       | Rental transactions  | Availability, booking states, sandbox payment, cancellation/refund. |
| 9–10      | LLM/RAG              | AI listing draft, natural search and policy assistant.              |
| 11–12     | Recommendations/CV   | Ranking, image classification and inspection prototype.             |
| 13–14     | Trust/operations     | Notifications, reviews, disputes, moderation and admin.             |
| 15–16     | Hardening/submission | Tests, performance/security checks, deployment and report.          |

## 16.1 Weekly Working Practice

- Plan 3–5 measurable tasks each week.
- Implement and test backend API before UI integration.
- Commit frequently with descriptive Git messages.
- Keep main branch deployable; use feature branches.
- Update API docs and migrations with each feature.
- Reserve weekly time for bug fixing and refactoring.

# 17. Risks, Assumptions and Constraints

| **Risk / assumption** | **Impact**                   | **Mitigation**                                                      |
|-----------------------|------------------------------|---------------------------------------------------------------------|
| LLM API cost/outage   | AI unavailable/expensive     | Quotas, timeout, fallback and provider abstraction.                 |
| Insufficient CV data  | Poor inspection accuracy     | Limit categories; build labeled dataset; report limitations.        |
| Unsafe/fake listings  | User harm and trust loss     | Moderation, reporting, verification and restricted categories.      |
| Payment complexity    | Inconsistent booking/payment | Sandbox, signed webhooks, idempotency and reconciliation.           |
| Concurrent booking    | Double booking               | DB transaction, constraint and concurrency tests.                   |
| Individual workload   | Scope not completed          | Prioritize core marketplace then AI; defer optional features.       |
| Privacy exposure      | Sensitive data leakage       | Minimize collection, restrict access, encrypt transport, retention. |
| Location inaccuracies | Poor nearby results          | Consent, manual area option and approximate-distance label.         |

## 17.1 Assumptions

- Initial release is a prototype/pilot, not a nationwide marketplace.
- Users have internet access and a modern browser.
- Sandbox payment and LLM/vision provider access may be available.
- Pickup/return are coordinated by users unless delivery is added.
- One student develops the project; scope is time-boxed.

# 18. Appendices

## 18.1 Repository Layout

```
rentora/
├── rentora-frontend/
├── rentora-backend/
├── rentora-ai/
├── infra/
├── docs/
└── README.md
```

## 18.2 Initial Backlog

| **Priority** | **Epic**        | **Tasks**                                                 |
|--------------|-----------------|-----------------------------------------------------------|
| P0           | Foundation      | Repositories, Docker Compose, PostgreSQL, migrations, CI. |
| P0           | Identity        | Register, login, profile, roles and ownership checks.     |
| P0           | Listings        | Categories, product CRUD, image storage and status.       |
| P0           | Discovery       | Search, filters, details and availability.                |
| P0           | Booking         | Overlap prevention, state machine and price calculation.  |
| P1           | Payments        | Sandbox order, webhook verification and refund records.   |
| P1           | AI listing      | Image upload, draft generation and owner confirmation.    |
| P1           | LLM/RAG         | Tool-based live search and policy citations.              |
| P1           | Recommendations | Content ranking and cold-start.                           |
| P2           | Inspection      | Pickup/return images, CV comparison and review.           |
| P2           | Operations      | Notifications, disputes, moderation and analytics.        |

## 18.3 Definition of Done

- Acceptance criteria met.
- Backend validation and authorization implemented.
- Automated tests pass.
- API documentation updated.
- UI handles loading, empty, success and error states.
- No secrets committed to Git.
- Database migration included.
- Feature demonstrated in target environment.

## 18.4 Engineering References

- ISO/IEC/IEEE 29148 — requirements engineering guidance.
- OWASP ASVS — application security verification.
- WCAG 2.2 — accessibility guidance.
- Spring Boot and Spring Security official documentation.
- PostgreSQL documentation — transactions, indexes and range types.
- OpenAPI Specification — API documentation.
- NIST AI Risk Management Framework — AI risk governance.


# 19. Change Request CR-01 — Marketplace UX Overhaul & Extended Features

## 19.1 Revision History

| Version | Date | Description | Author | Status |
|:---|:---|:---|:---|:---|
| **v1.0** | 2026-11-01 | Baseline SRS covering FR-01 through FR-22 (Phases 1 to 4) | Rentora Engineering Team | Approved |
| **v1.1** | 2026-11-01 | CR-01: UX overhaul, location selector, OTP & Google auth, multi-item cart & 2-step checkout, tiered pricing, wishlist, delivery, damage protection, KYC, waitlist, support entry points, 24+ categories | Rentora Engineering Team | Approved |

---

## 19.2 New Functional Requirements (FR-23 to FR-40)

### FR-23: Location Selector (Priority: P0)
Header displays current city and pincode with dropdown/modal to change it via manual pincode entry or "Use My Location" (HTML5 geolocation with explicit consent). Selection is stored in user profile (if authenticated) or `localStorage`. Selection filters product discovery, distance calculations, and the "Available in / Deliver to" tag. Dedicated city landing pages available at `/c/{city-slug}`.

### FR-24: Mobile-Number OTP & Social Authentication (Priority: P0)
Unified login/sign-up modal with +91 mobile input, mandatory Terms & Conditions / Privacy Policy acknowledgment, and "Send OTP" action, complemented by Google OAuth and Email/Password alternatives. OTP service utilizes an `OtpProvider` adapter (default: local console/dev provider; SMS gateway pluggable).
- **Security & Privacy**: 6-digit random OTP, BCrypt/SHA-256 hashed at rest, 5-minute TTL, max 3 verification attempts, 60-second resend cooldown, per-phone and per-IP rate limiting, zero plain-text logging.
- Existing email+password authentication (FR-01) is preserved. Multiple identity providers (Phone, Email, Google) can be linked to a single `User` entity.

### FR-25: Home Page Redesign & Lightweight CMS (Priority: P0)
- **Header**: Sticky navigation with brand logo, location selector, typeahead search bar, quick category links, wishlist button with count badge, My Rentals / Orders shortcut, and login/avatar menu.
- **Hero Banner Carousel**: Interactive banner carousel supporting admin-managed promotional banners, seasonal/festive campaigns, and promo-code highlight bars.
- **Content Rails**: "Popular Categories" icon-tile grid, "Top Rented Categories" with "View All", "List your item and start earning" CTA partner banner, "Trending Rentals", and "Recently Added" rails.
- **Trust, FAQs & Footer**: "How Trust Works" 3-step security explainer, FAQ accordion with "Still have questions?" card, and rich footer featuring company links, served cities, category links, legal/trust policies, and social links.
- **Admin CMS**: Lightweight CMS backend allowing administrators to create, update, and reorder banners, FAQs, cities, and footer links without code deployment.

### FR-26: Mobile-First Navigation & Progressive Web App (Priority: P1)
- **Bottom Navigation (<768px)**: Fixed 4-tab bar: `Home`, `Rent` (Marketplace), `Lend` (Listing Wizard), and `My Rentals`.
- **Installable PWA**: Real PWA implementation including `manifest.json`, Web App Service Worker with cache-first strategy for static assets, network-first for APIs, and an offline fallback page. Replace static "Download App" banners with native "Install Rentora" prompts.

### FR-27: Search Overlay & Live Typeahead (Priority: P0)
Modal search overlay triggered from the header search bar:
- Live typeahead keyword suggestions (instant DB prefix/full-text match, zero-AI dependency).
- Popular platform searches and user's recent search history (stored locally/per-user).
- Top product recommendations and featured categories.
- "Suggest a product" submission modal when search yields zero results; submissions stored in `product_suggestions` table for admin market demand review.

### FR-28: Wishlist & Real Social Proof Discovery (Priority: P0)
- Heart icon toggle on product cards and detail pages; dedicated `/wishlist` management page.
- "Recently Viewed Products" carousel persisted across sessions.
- "Similar products people viewed" rail on product detail pages (content-based category/tag similarity).
- Real social-proof badges: "Rented N times this month" (strictly computed from verified non-cancelled `bookings` records; zero fabricated metrics). Condition badges and "New" listing tags.

### FR-29: Rental Date Picker Modal (Priority: P0)
Interactive 2-month range calendar:
- Booked dates and owner-blocked dates disabled in real time via `/api/v1/products/{id}/availability`.
- Start date, end date, and chargeable rental days calculation.
- Configurable free delivery/pickup day offset note when owner delivery is enabled.
- Long-duration savings banner. Server remains authoritative on date overlap and pricing calculations.

### FR-30: Tiered Pricing, Tenures & Product Bundles (Priority: P0)
- Listings define daily, weekly, and monthly rates with long-duration discount tiers (e.g. 3+ days: 5%, 7+ days: 10%, 30+ days: 15%, capped at 20%).
- Tenure selector on product page (1 Day, 3 Days, 7 Days, 1 Month, etc.) with real strike-through price when a discount applies.
- Clear "Price includes GST" breakdown computed server-side.
- Optional product bundles/variants (e.g. "Console + 2 Controllers", "Body only" vs "Body + Kit Lens") with variant-specific pricing and availability tracking.

### FR-31: Multi-Item Cart & Two-Step Checkout (Priority: P0)
Multi-item cart supporting grouped rental checkout:
- **Step 1: Cart Review**: Item list, tenure adjustments, damage protection toggle, coupon code field, and transparent "Cart Total" cost summary.
- **Cost Summary Breakdown**: Refundable Security Deposit (green `[Refundable]` badge), Platform Service Fee (blue `[Non-Refundable]` badge), Net Rent, Applicable GST, Coupon Discount, and prominent Electric Indigo "To Pay Now" bar.
- **Step 2: Delivery Address & Slot**: Delivery vs self-pickup selection, address confirmation, floor/lift availability, and delivery slot preference.
- **Order Grouping**: One parent `Order` groups multiple item `Bookings`; individual booking exclusion constraints and row-locks are preserved so double-booking prevention remains bulletproof.
- Server recomputes all totals; client-supplied prices are strictly rejected.

### FR-32: Coupons & Promo Codes (Priority: P1)
Admin-managed promotional coupons:
- Validation rules: Flat amount or percentage discount, minimum cart value, maximum discount cap, usage limit per user, global redemption limit, category scope, and validity window.
- "View Available Coupons" slider in the cart drawer.
- Server-side atomic redemption with audit logging; duplicate or concurrent redemptions blocked.

### FR-33: Optional Delivery & Pickup Service (Priority: P1)
P2P owner-provided delivery options:
- Owners can opt into offering delivery on a listing, defining flat delivery fee, maximum delivery radius (km), and delivery time slots.
- Checkout prompts renter for delivery address, floor number, lift availability, and preferred slot.
- Handover workflow requires dual confirmation (OTP or in-app check-off) tied into condition inspection photos.

### FR-34: Rentora Protect Damage Waiver Add-On (Priority: P1)
Optional damage protection add-on:
- Configurable fee (e.g. 5–8% of net rent) reducing renter's accidental damage liability up to a maximum platform cap (e.g. ₹10,000).
- Transparent terms displayed during checkout: covers accidental cosmetic and minor structural damage; explicitly excludes gross negligence, water immersion, and theft.
- Grounded in official policy documents and integrated with the dispute resolution workflow.

### FR-35: KYC Verification (Priority: P1)
Two-sided identity verification for renters and owners:
- Flow: Government ID document upload (Aadhaar / Driving License / Passport) + live selfie verification via `KycProvider` (manual admin review default).
- Statuses: `NOT_STARTED`, `PENDING_REVIEW`, `VERIFIED`, `REJECTED`.
- Verified user badge displayed on profiles and public listings. Configurable order value threshold (e.g. orders > ₹5,000 require completed KYC).
- **Privacy & Compliance**: ID numbers masked/tokenized; documents stored in private MinIO/S3 bucket with encrypted keys; view actions logged in audit table; admin-only access.

### FR-36: Waitlist & "Vote to Launch" (Priority: P2)
Demand generation for unavailable products/categories in specific cities:
- "Vote to Launch" CTA on out-of-stock items or unserviced cities.
- Real-time progress bar (e.g. "362 / 1,000 votes to launch").
- Automatic notification dispatch to waitlisted users when matching inventory is published.

### FR-37: Customer Support Entry Points (Priority: P0)
- Floating "Chat with Us" action button with configurable WhatsApp integration and operating hours disclosure.
- Help Center & FAQ portal with real-time topic search.
- Embedded Policy RAG Assistant drawer for instant, grounded policy inquiries without human agent dependency.

### FR-38: Partner / "Lend with Rentora" Onboarding (Priority: P1)
Dedicated `/lend` landing page:
- Peer-to-peer lender earnings calculator based on equipment category and replacement value.
- Trust and insurance guarantees overview.
- Guided 1-click transition into the Listing Wizard with pre-populated AI listing draft assistance.

### FR-39: Expanded Categories (Priority: P0)
Seed at least 24 top rental categories with bespoke SVG icon-tile art:
1. Home Appliances, 2. Furniture, 3. Musical Instruments, 4. Medical Equipment, 5. Laptops & Computers, 6. Electronics & AV, 7. Fitness & Gym Gear, 8. Cameras & Lenses, 9. Kids Utilities & Toys, 10. Biking & Hiking Gear, 11. Drones & Aerial, 12. Gaming Consoles, 13. Wedding & Events, 14. Generators & Power, 15. Automobiles & Scooters, 16. Power Tools & Machinery, 17. Books & Media, 18. Projectors & Screens, 19. Party & DJ Sound, 20. Costumes & Fashion, 21. Camping & Tents, 22. Office & Workspace, 23. Water Sports, 24. Heavy Gardening.
- Enforce category-specific policies (e.g. medical equipment requires disclaimer; vehicles require driving license check).

### FR-40: My Rentals & Orders Dashboard (Priority: P0)
Comprehensive `/orders` and `/bookings` interface:
- Status tabs: `Upcoming`, `Active`, `Completed`, `Cancelled`.
- Rich cards showing item thumbnail, rental dates, owner details, delivery status, and status chips.
- Contextual primary action buttons: `Pay Balance`, `View Delivery Slot`, `Inspect & Pickup`, `Initiate Return`, `Download Invoice (PDF)`.

---

## 19.3 New Use Cases

- **UC-18: Multi-Item Cart Checkout & Order Placement**: Renter adds multiple items across different owners, reviews itemized tenures, selects damage protection and coupon, selects delivery address, and completes payment in a single atomic transaction.
- **UC-19: Location Selection & Pincode Resolution**: User selects Bangalore / 560038 via header modal; catalog filters automatically and displays distance estimations.
- **UC-20: Phone OTP Authentication**: Renter inputs Indian phone number, receives 6-digit OTP, verifies within 5 minutes, and logs in seamlessly.
- **UC-21: Wishlist & Social Proof Discovery**: Renter saves items to wishlist, sees authentic monthly rental frequency, and browses similar products viewed by peers.
- **UC-22: Tiered Tenure Rental Booking**: Renter selects 1-Month tenure on a camera, receives a 15% long-term discount, and views GST breakdown.
- **UC-23: Coupon Code Application**: Renter enters promo code `RENTORA100`, backend verifies eligibility, applies ₹100 discount, and decrements usage count idempotently.
- **UC-24: Optional Delivery & Slot Selection**: Owner enables ₹150 delivery within 10 km; renter enters flat/floor and selects 10 AM - 1 PM delivery slot.
- **UC-25: KYC Document Submission & Verification**: High-value renter uploads Aadhaar front/back and selfie; admin reviews and approves in moderation dashboard, awarding `VERIFIED` badge.

---

## 19.4 New Database Tables & Schemas

1. `carts` (`cart_id UUID PK`, `user_id UUID FK`, `session_token VARCHAR`, `created_at`, `updated_at`)
2. `cart_items` (`item_id UUID PK`, `cart_id UUID FK`, `product_id UUID FK`, `variant_id UUID FK NULL`, `start_date DATE`, `end_date DATE`, `tenure_days INT`, `protect_selected BOOLEAN`, `created_at`)
3. `orders` (`order_id UUID PK`, `user_id UUID FK`, `order_number VARCHAR UNIQUE`, `total_rent NUMERIC`, `total_deposit NUMERIC`, `total_fee NUMERIC`, `total_tax NUMERIC`, `discount_amount NUMERIC`, `final_amount NUMERIC`, `status VARCHAR`, `created_at`)
4. `order_items` (`order_item_id UUID PK`, `order_id UUID FK`, `booking_id UUID FK`, `product_id UUID FK`, `daily_price NUMERIC`, `tenure_days INT`, `rent_amount NUMERIC`, `deposit_amount NUMERIC`)
5. `coupons` (`coupon_id UUID PK`, `code VARCHAR UNIQUE`, `discount_type VARCHAR`, `discount_value NUMERIC`, `min_order_value NUMERIC`, `max_discount NUMERIC`, `usage_limit INT`, `used_count INT`, `valid_from TIMESTAMPTZ`, `valid_until TIMESTAMPTZ`, `is_active BOOLEAN`)
6. `coupon_redemptions` (`redemption_id UUID PK`, `coupon_id UUID FK`, `user_id UUID FK`, `order_id UUID FK`, `redeemed_at TIMESTAMPTZ`)
7. `wishlists` (`wishlist_id UUID PK`, `user_id UUID FK`, `product_id UUID FK`, `created_at TIMESTAMPTZ`, UNIQUE(`user_id`, `product_id`))
8. `recent_searches` (`search_id UUID PK`, `user_id UUID FK NULL`, `session_token VARCHAR`, `query_text VARCHAR`, `created_at TIMESTAMPTZ`)
9. `recently_viewed` (`view_id UUID PK`, `user_id UUID FK NULL`, `product_id UUID FK`, `viewed_at TIMESTAMPTZ`)
10. `price_tiers` (`tier_id UUID PK`, `product_id UUID FK`, `min_days INT`, `discount_percentage NUMERIC`, `created_at TIMESTAMPTZ`)
11. `product_variants` (`variant_id UUID PK`, `product_id UUID FK`, `name VARCHAR`, `sku VARCHAR`, `additional_daily_price NUMERIC`, `is_available BOOLEAN`)
12. `delivery_options` (`delivery_id UUID PK`, `product_id UUID FK`, `is_delivery_available BOOLEAN`, `delivery_fee NUMERIC`, `max_radius_km NUMERIC`)
13. `delivery_slots` (`slot_id UUID PK`, `booking_id UUID FK`, `slot_date DATE`, `start_time TIME`, `end_time TIME`, `address_line TEXT`, `floor_number INT`, `has_lift BOOLEAN`)
14. `protect_plans` (`plan_id UUID PK`, `name VARCHAR`, `rate_percentage NUMERIC`, `coverage_cap NUMERIC`, `is_active BOOLEAN`)
15. `booking_protect` (`protect_id UUID PK`, `booking_id UUID FK`, `fee_paid NUMERIC`, `coverage_cap NUMERIC`, `status VARCHAR`)
16. `kyc_requests` (`kyc_id UUID PK`, `user_id UUID FK`, `status VARCHAR`, `document_type VARCHAR`, `id_number_masked VARCHAR`, `rejection_reason TEXT`, `submitted_at TIMESTAMPTZ`, `reviewed_at TIMESTAMPTZ`)
17. `kyc_documents` (`doc_id UUID PK`, `kyc_id UUID FK`, `doc_type VARCHAR`, `storage_key VARCHAR`, `uploaded_at TIMESTAMPTZ`)
18. `waitlist_entries` (`waitlist_id UUID PK`, `user_id UUID FK NULL`, `category_slug VARCHAR`, `product_name VARCHAR`, `city VARCHAR`, `created_at TIMESTAMPTZ`)
19. `product_suggestions` (`suggestion_id UUID PK`, `user_id UUID FK NULL`, `product_name VARCHAR`, `category_hint VARCHAR`, `city VARCHAR`, `created_at TIMESTAMPTZ`)
20. `cms_banners` (`banner_id UUID PK`, `title VARCHAR`, `subtitle VARCHAR`, `image_url VARCHAR`, `cta_text VARCHAR`, `cta_link VARCHAR`, `promo_code VARCHAR`, `display_order INT`, `is_active BOOLEAN`)
21. `cms_faqs` (`faq_id UUID PK`, `question TEXT`, `answer TEXT`, `category VARCHAR`, `display_order INT`, `is_active BOOLEAN`)
22. `cms_cities` (`city_id UUID PK`, `name VARCHAR`, `slug VARCHAR UNIQUE`, `pincode VARCHAR`, `is_active BOOLEAN`, `display_order INT`)
23. `cms_links` (`link_id UUID PK`, `section VARCHAR`, `label VARCHAR`, `url VARCHAR`, `display_order INT`)
24. `otp_challenges` (`challenge_id UUID PK`, `phone VARCHAR`, `otp_hash VARCHAR`, `attempts INT`, `expires_at TIMESTAMPTZ`, `verified_at TIMESTAMPTZ`, `created_at TIMESTAMPTZ`)
25. `user_identities` (`identity_id UUID PK`, `user_id UUID FK`, `provider VARCHAR`, `provider_subject VARCHAR`, `created_at TIMESTAMPTZ`)

---

## 19.5 New API Endpoints (Base `/api/v1`)

- **Locations & Search**: `GET /locations/resolve`, `GET /search/suggest`, `GET /search/popular`, `POST /suggestions`
- **Wishlist & Social Proof**: `GET /wishlist`, `POST /wishlist/{productId}`, `DELETE /wishlist/{productId}`, `GET /products/{id}/similar`
- **Pricing & Tenures**: `GET /products/{id}/pricing` (computes tenure discounts, GST breakdown)
- **Cart & Multi-Item Checkout**: `GET /cart`, `POST /cart/items`, `PATCH /cart/items/{itemId}`, `DELETE /cart/items/{itemId}`, `POST /cart/quote`, `POST /checkout`
- **Coupons**: `GET /coupons/available`, `POST /coupons/validate`
- **Orders & Deliveries**: `GET /orders`, `GET /orders/{id}`, `POST /orders/{id}/cancel`, `POST /bookings/{id}/delivery-slot`
- **KYC**: `POST /kyc/start`, `GET /kyc/status`, `POST /admin/kyc/{id}/decision`
- **Waitlist**: `POST /waitlist`, `GET /waitlist/counts`
- **Authentication**: `POST /auth/otp/send`, `POST /auth/otp/verify`, `POST /auth/google`
- **CMS**: `GET /cms/home`, plus admin CRUD for banners, FAQs, cities, links
