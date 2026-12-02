# 9jaSource

Concept, prototype and submission package for a B2B manufacturing and wholesale marketplace for Nigeria, starting in Aba, Abia State. *"9jaSource" is a provisional name — trademark/domain/CAC availability unchecked.*

| Path | What |
|---|---|
| `prototype/` | Working no-build prototype (open `prototype/index.html`, or `python3 -m http.server -d prototype`). Fictional demo data, localStorage state. |
| `docs/01-submission-package.md` | 19-section submission package (concept, research plan, competitors, model, GTM, risks, M&E) |
| `docs/02-technical-architecture.md` | Stack, architecture, roles, API, security, payments decision record |
| `docs/03-roadmap-budget.md` | Roadmap and ₦ budget framework (estimates, not quotations) |
| `docs/04-qa-review.md` | QA review and known limitations |
| `db/schema.sql` | PostgreSQL production schema (validated on PG16) |

## Demo script (≈4 min)
1. Home → search **shoes** → open *Men's Leather Loafers* → manufacturer profile (Aba).
2. **Request a quotation** → sign in as demo buyer → RFQ for **500** pairs → see demo quotation (₦15,200 × 500) → **Accept** to create a PO.
3. Sign out → **List your factory** (register) → add a product. Sign in as demo manufacturer → RFQ inbox → send a quotation → advance order stages.
4. Sign in as demo admin → verification queue → tick checks → watch the badge level change.

Prototype only: no real payments, verification, logistics or authentication.
