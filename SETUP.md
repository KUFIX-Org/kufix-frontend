# KUFIX Frontend Setup

## 1. Requirements

- Node.js 20 or newer
- A running KUFIX backend (see `../Kufix-Backend/SETUP.md`)

## 2. Configure

```bash
cd Kufix-Frontend
cp .env.example .env.local
```

Local development uses the Vite proxy, so the defaults are usually enough:

```env
VITE_API_URL=
VITE_BACKEND_ORIGIN=http://localhost:4000
VITE_PORT=5173
```

If you set `VITE_API_URL`, it must be the backend origin without a trailing slash, for example `http://localhost:4000` or `https://api.example.com`.

## 3. Install and run

```bash
npm install
npm run dev
```

Open <http://localhost:5173>.

## 4. Verify the connection

- Homepage service cards should load from `/api/categories`.
- `/professionals` should load from `/api/providers`.
- `/jobs` should load from `/api/public/community`.
- Login with a seeded account should open `/dashboard` and load the workspace.

If requests fail with a CORS or cookie error, confirm the backend's `FRONTEND_ORIGIN` includes exactly this frontend origin and restart the backend after changing its environment.

## 5. Production build

```bash
npm run build
npm run preview
```

Serve the contents of `dist/` with an SPA fallback so deep links such as `/dashboard?tab=wallet` resolve to `index.html`. Set `VITE_API_URL` at build time for a separate backend domain.

## 6. Demo accounts

Use the accounts in the backend setup guide. Seeded demo passwords are:

- Admin: `Kufix.official@gmail.com` / `12345678`
- Customer demo: `customer@kufix.test` / `Demo123!`
- Provider demo: `provider@kufix.test` / `Demo123!`
- Admin demo: `admin@kufix.test` / `Demo123!`
- Six demo professional profiles use `KufixPro2026!` with the provider emails listed in `../Kufix-Backend/seed/data/providers.js`.

## 7. Troubleshooting

- Empty categories/providers — run `npm run db:seed` in the backend.
- `401` on dashboard actions — log in again; check that the backend is reachable and cookies are not blocked.
- Avatar or work photos do not load — confirm the backend serves `/uploads` and the frontend proxy target is correct.
- Paystack return does not restore the session — confirm `FRONTEND_ORIGIN` and `BACKEND_ORIGIN` are configured on the backend; callback URLs use those values, never the request origin.
