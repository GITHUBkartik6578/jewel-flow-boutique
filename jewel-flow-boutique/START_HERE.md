# 🚀 Jewel Flow Boutique — How to Run

## Prerequisites
- Node.js v18+
- npm

---

## Step 1 — Start the Backend

```bash
cd jewel-flow-boutique/backend
npm install
npm run dev
```
Backend runs on: http://localhost:4000

---

## Step 2 — Start the Frontend (in a new terminal)

```bash
cd jewel-flow-boutique
npm install
npm run dev
```
Frontend runs on: http://localhost:8080

---

## Bugs Fixed (Summary)

| # | Bug | Fix |
|---|-----|-----|
| 1 | `GET /api/profile` route missing — AuthContext & CheckoutInfo & ProfileSetup all called it but backend only had `/api/profile/:userId` | Added token-based `GET /api/profile` route to server.js |
| 2 | `PUT /api/profile` route missing — ProfileSetup sent PUT but backend had no PUT handler | Added `PUT /api/profile` route to server.js |
| 3 | `const Razorpay` declared twice — once at top (unused) and once inside the if-block, causing a runtime conflict | Kept only one clean Razorpay declaration |
| 4 | `require('mongodb').ObjectId` used with `new require(...)` syntax — unstable pattern | Changed to `const { ObjectId } = require('mongodb')` |
| 5 | `lovable-tagger` dev dependency in vite.config.ts — crashes npm run dev if not installed via Lovable platform | Removed it from vite.config.ts and package.json |
| 6 | `razorpay` npm package in frontend `package.json` — Razorpay SDK is backend-only | Removed from frontend dependencies |
| 7 | `JWT_SECRET` missing from backend `.env` — tokens signed with fallback string `'your-secret-key'` | Added proper JWT_SECRET to backend/.env |
| 8 | `/api/addresses` POST — no `user_id` fallback if not in body (ProfileSetup doesn't send it) | Server now extracts `user_id` from JWT token as fallback |

