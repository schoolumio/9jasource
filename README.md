# 9jaSource

B2B manufacturing and wholesale marketplace for Nigeria, starting in Aba, Abia State. *"9jaSource" is a provisional name — trademark/domain/CAC availability unchecked.*

**Stack:** Next.js 16 (App Router) · TypeScript · PostgreSQL (Drizzle ORM) · server actions · zod · bcrypt + signed session cookies · deployable on Vercel.

## Run locally
```bash
cp .env.example .env.local        # set DATABASE_URL and AUTH_SECRET
npm install
npm run db:setup                  # migrations + fictional sample data
npm run dev                       # http://localhost:3000
```
Tests (needs a running server and `playwright`): `BASE_URL=http://localhost:3000 node tests/e2e.js`

## Deploy
See **[docs/05-deploy-vercel.md](docs/05-deploy-vercel.md)**.

## Documents
| File | What |
|---|---|
| `docs/01-submission-package.md` | 19-section submission package |
| `docs/02-technical-architecture.md` | Architecture, roles, API, security, payments decision record |
| `docs/03-roadmap-budget.md` | Roadmap and ₦ budget framework (estimates, not quotations) |
| `docs/04-qa-review.md` | QA review |
| `docs/05-deploy-vercel.md` | Vercel deployment guide |
| `docs/06-production-readiness.md` | What is built, what is not, and what is required before public launch |
| `db/schema.sql` | Original full target schema (payments, shipments etc. — future); the live schema is `lib/schema.ts` + `drizzle/` |

## Demo mode
`NEXT_PUBLIC_DEMO_MODE=true` shows a "Demo environment" notice and one-click demo sign-in. Sample businesses are fictional, flagged `is_demo`, and labelled "Sample" in the UI. Remove them with `CONFIRM=yes npm run db:purge-demo`.
