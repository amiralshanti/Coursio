# Deploying Coursio (Vercel + Render)

This guide deploys the **frontend to Vercel** and the **backend to Render**, using your
existing **MongoDB Atlas**, **Cloudflare R2**, and **custom domain**.

Architecture:

```
Browser ──> Vercel (Next.js frontend, e.g. https://coursio.com)
                │  axios calls NEXT_PUBLIC_API_URL
                ▼
            Render (Express API, e.g. https://api.coursio.com)
                ├─ MongoDB Atlas
                ├─ Cloudflare R2 (uploads)
                └─ PayPal (live)
```

---

## 0. One-time: push the code to GitHub

Render and Vercel both deploy from your GitHub repo (`amiralshanti/coursio`). All the
current feature work must be committed and pushed first:

```bash
git add -A
git commit -m "Deploy-ready: sessions/bookings/wishlist features + deploy config"
git push origin main
```

> Secrets are safe: `backend/.env` and `frontend/.env.local` are gitignored and will **not** be pushed.

---

## 1. MongoDB Atlas — allow Render to connect

1. Atlas → your cluster → **Network Access** → **Add IP Address**.
2. Add `0.0.0.0/0` (allow from anywhere). Render's free tier doesn't give static IPs, so
   this is required. Your DB is still protected by the username/password in the connection string.
3. Copy your connection string (Atlas → **Connect** → **Drivers**). It looks like:
   `mongodb+srv://USER:PASS@cluster0.xxxxx.mongodb.net/coursio?retryWrites=true&w=majority`
   — make sure it ends with `/coursio` (the database name).

---

## 2. Deploy the backend on Render

The repo includes **`render.yaml`** (a Blueprint), so this is mostly automatic.

1. [dashboard.render.com](https://dashboard.render.com) → **New** → **Blueprint**.
2. Connect the `amiralshanti/coursio` repo. Render reads `render.yaml` and proposes a web
   service `coursio-backend` rooted in `backend/`.
3. Click **Apply**. The first build will run `npm install` then `npm start`.
4. Open the new service → **Environment** and fill in every var marked “set in dashboard”:

   | Variable | Value |
   |---|---|
   | `MONGO_URI` | your Atlas connection string (step 1) |
   | `JWT_SECRET` | a long random string (e.g. `openssl rand -hex 32`) |
   | `CLIENT_URL` | your frontend URL — fill this **after** step 3 (e.g. `https://coursio.com`) |
   | `PAYPAL_CLIENT_ID` / `PAYPAL_CLIENT_SECRET` | from PayPal **live** app |
   | `PAYPAL_WEBHOOK_ID` | from PayPal dashboard → your app → Webhooks (see step 5) |
   | `CLOUDFLARE_R2_*` | copy from your local `backend/.env` |
   | `CLOUDFLARE_R2_PUBLIC_URL` | your R2 public/custom-domain URL |
   | `SMTP_HOST/PORT/EMAIL/PASSWORD`, `CONTACT_EMAIL` | your email settings |
   | `GOOGLE_CLIENT_ID/SECRET/REFRESH_TOKEN` | optional — for Meet links on bookings |

5. **Manual Deploy** → **Deploy latest commit** after saving env vars.
6. Verify: open `https://<your-service>.onrender.com/api/health` → should return `{"status":"ok",...}`.

> **Free-tier note:** Render free services sleep after ~15 min idle and cold-start in ~30–60s.
> The cron jobs (`sessionReminders`, `dailyDigest`) only run while the service is awake — if you
> need reliable scheduled emails, use a paid instance or an external cron ping.

---

## 3. Deploy the frontend on Vercel

1. [vercel.com/new](https://vercel.com/new) → import `amiralshanti/coursio`.
2. **Root Directory** → set to **`frontend`** (important — it's a monorepo). Vercel auto-detects Next.js.
3. **Environment Variables**, add:

   | Variable | Value |
   |---|---|
   | `NEXT_PUBLIC_API_URL` | `https://<your-render-service>.onrender.com/api` (or `https://api.coursio.com/api`) |
   | `NEXT_PUBLIC_R2_HOSTNAME` | the hostname of your R2 public URL, e.g. `cdn.coursio.com` or `pub-xxxx.r2.dev` |

   > `NEXT_PUBLIC_R2_HOSTNAME` lets `next/image` load your course thumbnails/videos. Without it,
   > images from a custom R2 domain will 400. (`*.r2.dev` is already allowed by default.)

4. **Deploy.** Note the resulting URL (e.g. `https://coursio.vercel.app`).

---

## 4. Wire the two together

1. Back in **Render → coursio-backend → Environment**, set `CLIENT_URL` to your frontend origin.
   You can list multiple, comma-separated (the server now accepts a list):
   ```
   CLIENT_URL=https://coursio.com,https://www.coursio.com,https://coursio.vercel.app
   ```
2. Redeploy the backend so CORS picks up the new origins.
3. Reload the frontend and log in — auth uses a `Bearer` token (localStorage), so it works
   cross-domain. A successful login + course list confirms the wiring.

---

## 5. PayPal (live)

1. [developer.paypal.com](https://developer.paypal.com) → **Apps & Credentials** → **Live** → your app.
2. Copy the live **Client ID / Secret** into Render (`PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET`).
   `PAYPAL_MODE` is already `live` in `render.yaml`.
3. Add a **Webhook**: URL = `https://<your-backend>/api/payments/paypal/webhook`,
   event = `PAYMENT.CAPTURE.COMPLETED`. Copy the generated **Webhook ID** into `PAYPAL_WEBHOOK_ID`.
4. Make a $0.x test purchase end-to-end to confirm capture → enrollment.

---

## 6. Custom domain

**Frontend (Vercel):** Project → **Settings → Domains** → add `coursio.com` (and `www`). Vercel
shows the exact DNS records (an `A`/`ALIAS` for apex + `CNAME` for www) to add at your registrar.

**Backend (Render):** Service → **Settings → Custom Domains** → add `api.coursio.com`. Render gives
you a `CNAME` target. Add it at your registrar. Then update `NEXT_PUBLIC_API_URL` on Vercel to
`https://api.coursio.com/api` and `CLIENT_URL` on Render accordingly, and redeploy both.

> Both platforms issue HTTPS certs automatically once DNS resolves.

---

## 7. Post-deploy checklist

- [ ] `GET /api/health` returns ok on the live backend
- [ ] Frontend loads, course catalog populates (backend reachable, CORS ok)
- [ ] Register + login works
- [ ] A test PayPal purchase enrolls the student
- [ ] Course thumbnails/videos load (R2 hostname allowed)
- [ ] Create an admin: locally run `cd backend && node seeder.js` against the Atlas DB, **or**
      register a user and flip their `role` to `admin` in Atlas.
- [ ] Contact form sends email (SMTP configured)

---

## Notes / gotchas specific to this deploy

- **Uploads:** Render's disk is ephemeral. The app uploads to **R2** when R2 env vars are set, so
  this is fine — just make sure all `CLOUDFLARE_R2_*` vars are present on Render. (The local
  `backend/uploads/` fallback would lose files on every redeploy.)
- **Cookie vs Bearer:** the JWT cookie is `SameSite=Strict` in prod and won't cross domains, but
  the app authenticates with a `Bearer` token from localStorage, so login works regardless.
- **Cold starts:** first request after idle on Render free tier is slow; the frontend stays warm on Vercel.
