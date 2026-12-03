# Production readiness — honest status

The application is a real, deployable web app (Next.js 16, TypeScript, PostgreSQL, server-side sessions, validation, authorization checks). It is **ready for an investor demo and a closed pilot with supervised users**. It is **not** ready for an unsupervised public launch until the "Required before public launch" items are done.

## Implemented and tested (26 automated browser checks in `tests/e2e.js`)
- Public catalogue, search/filters, product & manufacturer pages, wholesale tier pricing (server-rendered from PostgreSQL)
- Buyer & manufacturer registration; passwords hashed (bcrypt); signed httpOnly session cookies (jose/JWT); role re-read from the DB on every request
- Login throttling (8 failures / 15 min per email), constant-time-style compare for unknown users
- RFQ → quotation → accept → purchase order → production stages → dispute → admin resolution, with ownership checks on every action (a buyer can only act on their own RFQs/orders; a manufacturer only on theirs; admin-only verification)
- Verification: levels L0–L3 derived from recorded checks; each admin change written to an audit log
- Input validation (zod) on every form, Nigerian phone format, future-date checks; parameterised SQL via Drizzle; React output escaping
- Security headers (CSP, HSTS, X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy); `/api/health`
- Versioned SQL migrations (`drizzle/`); seed and sample-data purge scripts; demo mode switchable by one environment variable

## Not implemented — must be stated honestly to investors
| Area | Status |
|---|---|
| Payments (Paystack/Flutterwave), escrow | **Not built.** Buyer and manufacturer settle directly; the app says it holds no funds. Needs provider review + legal opinion first |
| Real verification operations | The workflow and records exist; **no real manufacturer has been verified**. Sample businesses show illustrative checks and are tagged "Sample" |
| Logistics partners, shipment tracking, export documentation | Not built |
| Reviews | Not built (the UI says reviews open after completed orders) |
| Image/document uploads | Not built (illustrated placeholders are used; needs Vercel Blob/S3 + virus scanning) |
| Email / SMS / WhatsApp notifications | Not built (users must check dashboards) |

## Required before public launch
1. **Password reset & email verification** (not built) — needs an email provider (e.g. Resend/Postmark) and domain SPF/DKIM
2. **Terms of Service, Privacy Policy, NDPA 2023 compliance** (consent, retention, data-subject rights, DPO) — needs legal review
3. **Rate limiting at the edge** (Vercel Firewall / Upstash) in addition to login throttling; bot protection on registration
4. **Real photo/document uploads** with size/type limits and scanning
5. **Monitoring & backups**: error tracking (Sentry), uptime checks, Neon point-in-time recovery enabled and a restore drill
6. **Independent security review / penetration test**, dependency scanning in CI
7. **Automated tests in CI** (move `tests/e2e.js` into a pipeline; add unit tests for pricing/level logic)
8. **Accessibility audit** (keyboard/screen reader) and usability testing with Aba manufacturers on low-end Android phones
9. **Admin tooling**: user management, manufacturer suspension, dispute messaging
10. **Trademark, domain and CAC business-name** checks for the final brand name

## Known limitations
- Verification-level and category filters run partly in application code; fine for thousands of listings, revisit at scale.
- Hobby-tier hosting and free database tier have usage limits and no SLA.
- Sample prices, capacities and businesses are fictional.
