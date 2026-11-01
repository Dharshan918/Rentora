Project: Rentora — see docs/SRS.md (source of truth).
Stack: React+TS+Tailwind | Spring Boot 3 / Java 21 modular monolith | FastAPI AI service | PostgreSQL+pgvector | Redis | MinIO/S3.
- Core marketplace must work if AI is offline; AI calls need timeouts + fallbacks.
- LLM never invents products, prices, booking or payment status; only returns items from backend tool results.
- AI never confirms bookings/payments or publishes listings; CV inspection is advisory.
- Server recalculates all prices; never trust client ownerId/amount/payment status; check RBAC + ownership on every endpoint.
- Booking overlap prevented via transaction + row lock + PostgreSQL daterange exclusion constraint.
- Money = BigDecimal/NUMERIC + currency. UUID ids. timestamptz for events.
- Webhooks: verify signature, idempotent. Audit all critical actions.
- No secrets in Git; use .env.example. Add tests with every feature. Update OpenAPI + README.
- UI palette: #171A2F #5B5FEF #22C7B8 #B9B7FF #F5F6FC #FFFFFF #697087 #F3B95F #E66B70; Inter; WCAG 2.2 AA; mobile-first.
