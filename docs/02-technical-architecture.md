# Technical Architecture

## 1. Principles
Modular monolith first; managed services over self-hosting; Naira-in-kobo money handling; mobile-first, low-bandwidth; every trust claim backed by a database record; extract services only when metrics demand.

## 2. Recommended stack
| Layer | Choice | Why |
|---|---|---|
| Frontend | Next.js (App Router) + TypeScript + Tailwind CSS | SSR/SEO for catalogues, strong ecosystem, small bundles with server rendering for low bandwidth |
| API | NestJS (TypeScript) modular monolith *or* Next.js route handlers for MVP | One language across stack; clear module boundaries (auth, catalogue, rfq, orders, verification) |
| Database | PostgreSQL 15+ (managed) | Relational integrity for orders/quotes; JSONB for attributes; full-text + trigram search |
| ORM/migrations | Prisma or Drizzle | Typed schema, migrations in CI |
| Auth | Managed auth (e.g. Auth.js / Clerk / Supabase Auth) with email + phone OTP; argon2id if self-managed | Avoid rolling own crypto; phone OTP suits Nigeria |
| Files | S3-compatible object storage + CDN, pre-signed uploads, image resizing to WebP | Product images/docs off the app server |
| Search | Postgres FTS + pg_trgm at MVP; Typesense/Meilisearch when catalogue > ~50k items | Avoid early infra |
| Jobs/notifications | Queue (BullMQ/Redis or managed) → email, SMS, WhatsApp Business API (provider-dependent, requires approval) | RFQ alerts are core value |
| Observability | Sentry, structured logs, uptime checks | Small team |
| Hosting | Managed cloud with a nearby region (e.g. EU/ME/ZA — confirm latency & cost), CDN with African edge presence | Verify latency from Nigerian networks before choosing **[V]** |
| CI/CD | GitHub Actions → preview + staging + production | |
Team capability should override the above: choose the stack your engineers can maintain.

## 3. System diagram
```
Browser/PWA ──► CDN ──► Next.js web (SSR) ──► API (modules: auth | catalogue | rfq | orders | verification | admin)
                                              ├─► PostgreSQL (primary + read replica later)
                                              ├─► Object storage (images, verification docs; private bucket for docs)
                                              ├─► Queue ──► Workers (email/SMS/WhatsApp, image resize, virus scan)
                                              └─► Search (PG FTS → Typesense)
External: payment provider (post-review) · logistics partner APIs · KYC/CAC lookup (provider-dependent)
```

## 4. Roles & permissions
| Role | Can |
|---|---|
| Visitor | Browse public catalogue/profiles (no contact details) |
| Buyer | Create RFQs, view quotes on own RFQs, accept → order, raise disputes, review delivered orders |
| Manufacturer | Manage own profile/products, see RFQs directed to them or matching category/state, send quotes, update order stages |
| Verifier | Perform/record checks, view evidence docs; cannot change prices/orders |
| Admin | Everything above plus user management, dispute resolution, config |
| Support | Read-only on orders/disputes; no access to verification evidence |
Enforce with row-level checks in the API layer (`buyer_id = session.user`, `manufacturer.owner_user_id = session.user`) and optionally Postgres RLS. A manufacturer can never set their own verification level.

## 5. API structure (REST, versioned `/api/v1`, OpenAPI-documented)
```
POST /auth/register  /auth/login  /auth/otp/verify
GET  /manufacturers?state=&category=&level=&q=   GET /manufacturers/:slug
POST /manufacturers (create profile)   PATCH /manufacturers/:id
GET  /products?q=&category=&state=&minLevel=     GET /products/:id
POST /products   PATCH /products/:id   PUT /products/:id/price-tiers
POST /rfqs   GET /rfqs (mine / matching)   GET /rfqs/:id
POST /rfqs/:id/quotes   POST /quotes/:id/accept   POST /quotes/:id/decline
GET  /orders   GET /orders/:id   POST /orders/:id/status   POST /orders/:id/disputes
POST /uploads/presign
POST /admin/manufacturers/:id/checks   GET /admin/verification-queue   PATCH /admin/disputes/:id
POST /webhooks/payments  (signature-verified, idempotent)  — only after payment review
```
Conventions: cursor pagination, idempotency keys on POST that create orders/payments, consistent error envelope `{error:{code,message,fields?}}`.

## 6. Data model
See `db/schema.sql` (validated by loading into PostgreSQL 16). Key design: money in kobo; verification level derived from `verification_checks`; quotes unique per (rfq, manufacturer); orders unique per accepted quote; audit log for all admin/verification actions; reviews only for delivered orders.

## 7. Validation & error handling
Zod schemas shared between client and server; Nigerian phone normalised to E.164 (`+234…`); numeric bounds on qty/price; file type/size allowlist with server-side MIME sniffing and virus scan; dates must be future; server never trusts client-computed totals (recompute from quote). Errors: typed domain errors → 4xx with stable codes; unexpected → 500 with request-id, logged to Sentry without PII.

## 8. Security
OWASP ASVS L2 as target. HTTPS/HSTS; secure, HttpOnly, SameSite cookies; CSRF protection; rate limiting & OTP throttling; output encoding (the prototype escapes all user-supplied strings); parameterised queries only; private bucket + short-lived signed URLs for verification documents; secrets in a manager; least-privilege DB roles; backups with tested restore (daily + PITR); dependency scanning; audit log; admin MFA; contact details released only after an RFQ interaction to limit scraping/spam; NDPA 2023 compliance (consent, purpose limitation, retention, breach process) **[V legal]**; penetration test before public launch.

## 9. Nigerian-market design requirements
- ₦ pricing, `Intl.NumberFormat('en-NG')`; USD display only for export, with a stated rate source.
- Phone: Nigerian format validation and OTP; WhatsApp click-to-chat for post-RFQ contact.
- Addresses: state/LGA/city + landmark field (formal addressing is inconsistent).
- Low bandwidth: SSR, image compression/WebP/lazy loading, small JS budget (< ~150 KB initial target), PWA caching, no heavy video autoplay.
- Mobile-first, large tap targets (≥44px), plain-language copy; later Igbo/Hausa/Yoruba/Pidgin UI strings.
- Power/connectivity: form drafts saved locally; SMS/WhatsApp notifications.
- Customer support: WhatsApp + phone line during business hours; dispute SLA.
- Fraud prevention: OTP, staged verification, order limits for new accounts, manual review of first orders, report-abuse flow, no off-platform payment encouragement.

## 10. Payments (decision record)
**Not implemented.** Before integrating Paystack, Flutterwave or others, review: current fees, settlement times, supported channels (cards, transfer, USSD), B2B/large-ticket limits, KYC/KYB requirements, split-payment/sub-account support, chargeback and dispute terms, and whether holding funds for a marketplace is permitted under the provider's terms and CBN regulation. Platform **must not** hold or release customer funds (escrow) without a legal opinion and a licensed partner structure. Interim: record bank-transfer references and status manually; no funds flow through 9jaSource.

## 11. Deployment strategy
Environments: local → preview (per PR) → staging → production. Infrastructure as code; containerised app; blue/green or rolling deploys; DB migrations backward-compatible; feature flags for payments/export; error budgets and uptime alerts; daily backups + quarterly restore drill. Scale path: add read replica, move search to Typesense, split workers, then extract orders/payments service only if justified.

## 12. Migration from prototype
The prototype's entities (manufacturers, products with tiers, rfqs, quotes, orders, verification checks) map one-to-one to `db/schema.sql`. Re-implement UI in Next.js using the prototype's flows and copy as the UX specification.
