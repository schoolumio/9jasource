# Deploy 9jaSource to Vercel (free) — step by step

Time: about 20 minutes. Cost: ₦0 on free plans. You need a GitHub account (you have one: the repo `schoolumio/9jasource`) and a Vercel account.

> Vercel's free **Hobby** plan is intended for non-commercial/personal use (check Vercel's current terms). It is fine for an investor demo. A commercial launch should move to a paid plan.

## 1. Get the code onto a branch Vercel can deploy
The app is currently on branch `ccr-ed130dae-z4yc8y`. Easiest path: merge it into `main`.
1. GitHub → repo `schoolumio/9jasource` → **Pull requests → New** → base `main`, compare `ccr-ed130dae-z4yc8y` → **Create** → **Merge**.
   (If the repo has no `main` yet, in **Settings → Branches** set `ccr-ed130dae-z4yc8y` as the default branch instead.)

## 2. Import the project into Vercel
1. Go to <https://vercel.com> → **Sign up with GitHub**.
2. **Add New… → Project** → pick `9jasource` → **Import**.
3. Framework is detected as **Next.js**. Leave Root Directory, Build and Output settings at their defaults.
4. **Do not click Deploy yet** — add the database and variables first (steps 3–4). (If you did, that's fine; redeploy after step 4.)

## 3. Create the free Postgres database (Neon)
1. In the Vercel project: **Storage** tab → **Create Database** → choose **Neon (Postgres)** from the Marketplace → pick the **free plan**, a region close to your users (e.g. Frankfurt or the nearest available) → **Create** → **Connect to project** (all environments).
2. Vercel adds environment variables automatically. Open **Settings → Environment Variables** and check that **`DATABASE_URL`** exists.
   - If you only see `POSTGRES_URL`, add a new variable `DATABASE_URL` with the same value (use the pooled connection string).

## 4. Add the other environment variables
**Settings → Environment Variables** (apply to Production, Preview and Development):
| Name | Value |
|---|---|
| `AUTH_SECRET` | a random 32+ character string. Generate: `openssl rand -base64 48` (or use any password generator, 40+ chars) |
| `NEXT_PUBLIC_DEMO_MODE` | `true` for the investor demo (shows "Demo environment" notice and one-click demo sign-in) |
| `NEXT_PUBLIC_SITE_URL` | your final URL, e.g. `https://9jasource.vercel.app` |

## 5. Deploy
**Deployments → Redeploy** (or push any commit). When it finishes you get a URL like `https://9jasource-xxxx.vercel.app`.
At this point the site builds but the database is still empty — do step 6.

## 6. Create the tables and load the demo data (from your PC)
You need Node.js 20+ and Git installed.
```bash
git clone https://github.com/schoolumio/9jasource.git
cd 9jasource
git checkout main          # or the branch you deployed
npm install
npm i -g vercel
vercel login
vercel link                # choose the project you created
vercel env pull .env.local # downloads DATABASE_URL etc. to your PC
npm run db:setup           # creates tables, then loads the fictional sample data
```
Alternative (no CLI): copy the connection string from the Neon console and run
`DATABASE_URL="postgres://…" npm run db:setup` (Windows PowerShell: `$env:DATABASE_URL="postgres://…"; npm run db:setup`).

## 7. Check it works
- Open `https://<your-url>/api/health` → should show `{"ok":true}`.
- Open the home page → click **Sign in** → use the **Demo accounts** buttons.

## 8. Share with your investor
Send the production URL. Suggested 5-minute walkthrough:
1. **Home** → search *shoes* → open *Men's Leather Loafers* → adjust quantity to see tier pricing.
2. Open the Aba manufacturer → read the **verification record** (explain levels L0–L3).
3. **Request a quotation** → sign in as **Buyer** → RFQ for 500 pairs → see the sample quotation (₦15,200 × 500 = ₦7,600,000) → **Accept** → purchase order created.
4. Sign out → sign in as **Manufacturer** → show the RFQ inbox, send a quotation, advance the order through production stages.
5. Sign in as **Admin** → tick verification checks and watch a manufacturer's level change → resolve a dispute.
6. Say plainly what is real and what is not (see `docs/06-production-readiness.md`).

Optional: add a custom domain in **Settings → Domains**; Vercel gives you the DNS records to set at your registrar.

## 9. Switching from demo to a real launch
1. Remove the sample data: `CONFIRM=yes npm run db:purge-demo` (with `DATABASE_URL` set to production). Real users and manufacturers are kept.
2. Set `NEXT_PUBLIC_DEMO_MODE` to `false` (or delete it) and redeploy. The demo banner and demo sign-in buttons disappear and demo sign-in is refused server-side.
3. Create your real admin account: register normally, then promote it once in the Neon SQL editor:
   `UPDATE users SET role='admin' WHERE email='you@yourdomain.com';`
4. Complete the checklist in `docs/06-production-readiness.md` before inviting real manufacturers and buyers.

## Troubleshooting
| Symptom | Fix |
|---|---|
| Build fails: "DATABASE_URL is not set" | Add `DATABASE_URL` (step 3) and redeploy |
| Pages show an error after deploy | You haven't run step 6 (tables missing) |
| "AUTH_SECRET must be set…" | Add `AUTH_SECRET` (32+ chars) and redeploy |
| Demo buttons don't appear | `NEXT_PUBLIC_DEMO_MODE` must be exactly `true`; redeploy after changing it (it is baked in at build time) |
| Demo sign-in says "not seeded" | Run `npm run db:seed` |
| Reset demo data | `RESET=yes npm run db:seed` — **wipes every table**, including real data |
