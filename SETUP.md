# KUFIX Frontend Setup

## 1. Requirements

- Node.js 20.19+ or 22.12+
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

## 5. Media storage

Profile avatars and work photos are uploaded to backend endpoints as multipart form data and stored in Cloudinary by the backend. Verification documents use the same flow with private Cloudinary storage. Configure Cloudinary credentials in the backend environment only; do not put them in frontend `VITE_` variables. Files must be 5 MB or smaller.

If requests fail with a CORS or cookie error, confirm the backend's `FRONTEND_ORIGIN` includes exactly this frontend origin and restart the backend after changing its environment.

## 6. Production build

```bash
npm run build
npm run preview
```

Serve the contents of `dist/` with an SPA fallback so deep links such as `/dashboard?tab=wallet` resolve to `index.html`. Set `VITE_API_URL` at build time for a separate backend domain.

## 7. Demo accounts

Use the accounts in the backend setup guide. Seeded demo passwords are:

- Admin: `Kufix.official@gmail.com` / `12345678`
- Customer demo: `customer@kufix.test` / `Demo123!`
- Provider demo: `provider@kufix.test` / `Demo123!`
- Admin demo: `admin@kufix.test` / `Demo123!`
- Six demo professional profiles use `KufixPro2026!` with the provider emails listed in `../Kufix-Backend/seed/data/providers.js`.

## 8. Troubleshooting

- Empty categories/providers — run `npm run db:seed` in the backend.
- `401` on dashboard actions — log in again; check that the backend is reachable and cookies are not blocked.
- Avatar or work photos do not load — confirm Cloudinary is configured on the backend and its returned URLs are reachable.
- Paystack return does not restore the session — confirm `FRONTEND_ORIGIN` and `BACKEND_ORIGIN` are configured on the backend; callback URLs use those values, never the request origin.
