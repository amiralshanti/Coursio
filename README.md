# Coursio — Full-Stack E-Learning Platform

Coursio is a full-featured online learning platform where students browse and buy courses, watch lessons, take quizzes, and earn verifiable certificates; instructors create courses, host live sessions, and track earnings; and admins manage the platform, approve content, and process payouts.

Built with **Next.js 16**, **Node.js / Express**, and **MongoDB**.

---

## ✨ Features

### Students
- Browse & search courses by category, level, and keyword
- Enroll in free courses, or buy paid ones with **PayPal or Stripe (card)**
- Watch video lessons with a progress-tracking player
- Take **quizzes** (timed, single attempt, instant results)
- Earn **certificates** (PDF with QR code) and verify them publicly
- Leave ratings & reviews (enrolled students only)
- Wishlist, cart, and a personal learning dashboard
- Book **live group sessions** with instructors (PayPal or Stripe)

### Instructors
- Apply to teach (upload proof) — approved by an admin
- Build courses with sections, video lessons, and quizzes
- Host scheduled live sessions / availability
- **Earnings dashboard**: keep **97%** of every sale, link PayPal, request withdrawals
- Analytics: revenue, enrollments, and student stats

### Admins
- Approve instructor applications and publish/reject courses
- Manage users (roles, verification, activation)
- Platform revenue breakdown — Coursio keeps a **3% commission**
- Per-instructor earnings + payout processing
- Review pending courses and their lessons before publishing

### Platform
- **Email verification** flow (dev-safe — logs the link locally, no provider required)
- **SEO**: server-rendered metadata, Open Graph, canonical URLs, and JSON-LD for course pages
- Honest, data-driven homepage stats (no fake numbers)
- Course **content protection** (see below)

---

## 🔒 Content Protection
- **Access control:** non-enrolled users never receive lesson video URLs from the API.
- **Player guard:** download, right-click, and picture-in-picture disabled.
- **Watermark:** the student's email is overlaid faintly on the video to deter leaks.
- **Signed URLs (optional):** short-lived signed Cloudflare R2 links — enable with `R2_SIGNED_URLS=true` after making the bucket private.

---

## 🧱 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Framer Motion |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT (HttpOnly cookie + Bearer) + bcrypt |
| Payments | PayPal REST SDK + Stripe Checkout |
| File storage | Cloudflare R2 (S3 SDK) with local fallback |
| Email | Nodemailer (SMTP) — optional, dev-safe |
| PDF / QR | PDFKit + qrcode (certificates) |
| Charts | Recharts |

---

## 📁 Project Structure
```
Coursio/
├── backend/            # Express API
│   ├── controllers/    # Route handlers (auth, courses, payments, quizzes, …)
│   ├── models/         # Mongoose schemas
│   ├── routes/         # Express routers
│   ├── middleware/     # auth, role, upload
│   ├── services/       # paypal, stripe, cloudflare(R2), email, certificate
│   ├── seeder.js       # sample data
│   └── server.js       # entry point
└── frontend/           # Next.js app
    └── src/
        ├── app/        # App Router pages (courses, learn, instructor, admin, …)
        ├── components/ # UI + feature components
        ├── context/    # Auth & Cart
        ├── hooks/      # data hooks
        └── lib/        # axios instance & utils
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- A MongoDB instance (local `mongodb://localhost:27017` or MongoDB Atlas)

### 1) Clone
```bash
git clone https://github.com/<your-username>/coursio.git
cd coursio
```

### 2) Backend
```bash
cd backend
npm install
cp .env.example .env      # then fill in values (MongoDB URI is the only required one)
npm run seed              # optional: load sample courses, users, categories
npm run dev               # runs on http://localhost:5000
```

### 3) Frontend
```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev               # runs on http://localhost:3000
```

Open **http://localhost:3000**.

> Payments, R2 uploads, email, and Google Meet are all **optional** locally — the app runs with just MongoDB. Missing integrations fall back gracefully (local file storage, console-logged emails, etc.).

---

## 🔑 Environment Variables
Copy the example files and fill in what you need. Full reference: `backend/.env.example` and `frontend/.env.example`.

**Backend (`backend/.env`)** — required: `MONGO_URI`, `JWT_SECRET`. Optional: PayPal, Stripe, Cloudflare R2, SMTP, Google, `PLATFORM_FEE_RATE`, `REQUIRE_EMAIL_VERIFICATION`, `R2_SIGNED_URLS`.

**Frontend (`frontend/.env.local`)**: `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SITE_URL`.

> ⚠️ Never commit real `.env` files — they are git-ignored. Only `.env.example` (placeholders) is tracked.

---

## 👤 Sample Accounts (after `npm run seed`)
| Role | Email | Password |
|---|---|---|
| Admin | admin@coursio.com | password123 |
| Instructor | instructor@coursio.com | password123 |
| Student | alice@example.com | password123 |

---

## 📜 Scripts
**Backend:** `npm run dev` · `npm start` · `npm run seed`
**Frontend:** `npm run dev` · `npm run build` · `npm start`

---

## ☁️ Deployment
- **Backend** → Render (a `render.yaml` blueprint is included; set secrets in the dashboard).
- **Frontend** → Vercel (import the repo, set `NEXT_PUBLIC_API_URL` to the backend URL).

See `DEPLOY.md` for step-by-step instructions.

---

## 📝 License
Built as an educational project. Free to use and learn from.
