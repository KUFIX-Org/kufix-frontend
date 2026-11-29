# KUFIX Frontend

Vite + React single-page app for the KUFIX marketplace. This project is JavaScript-only (JSX); it contains no TypeScript files and no TypeScript dependencies.

## Stack

- Node.js 20.19+ or 22.12+
- Vite 8
- React 19
- React Router 7
- lucide-react icons
- Plain CSS copied from the original app (no Tailwind runtime dependency)

## Quick start

```bash
cp .env.example .env.local
npm install
npm run dev
```

Open <http://localhost:5173>. The Vite dev server proxies `/api` and `/uploads` to `http://localhost:4000` by default, so `VITE_API_URL` can stay empty during local development.

To use a deployed backend instead, set:

```env
VITE_API_URL=https://api.example.com
```

The backend must allow this frontend origin in `FRONTEND_ORIGIN` and use compatible cookie settings. See the backend [SETUP.md](../Kufix-Backend/SETUP.md).

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite dev server on port 5173 |
| `npm run build` | Create a production build in `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run check` | Syntax-check the Vite config |

## Pages and workspace

Public routes: `/`, `/services`, `/professionals`, `/professionals/:id`, `/jobs`, `/about`, `/become-a-provider`, `/privacy`, `/terms`, `/contact`, `/login`, `/signup`, `/request-quote`.

Authenticated users are routed to `/dashboard`. The workspace uses `?tab=` for its sections: overview, posts, bookings, quotes, messages, wallet, reviews, notifications, settings, support, plus verification, users, categories and analytics for the roles that can access them.

## Session handling

The backend sets an httpOnly `kufix_session_v3` cookie on login/register. The frontend uses that cookie for authenticated requests and does not store session tokens in browser storage or URLs.

## Media uploads

Profile avatars and work photos, plus private verification documents, are submitted as multipart requests to the backend. The backend validates the files and stores them in Cloudinary; Cloudinary credentials belong only in the backend environment, never in frontend `VITE_` variables. Uploads are limited to 5 MB.

## Project layout

```text
src/
  main.jsx          App bootstrap and providers
  App.jsx           Browser routes
  lib/              API client, auth context, data hook
  components/       Shared site UI, dashboard shell, chat, forms, engagement
  pages/            Route pages and workspace tabs
  styles/           Plain CSS from the original app
public/             Manifest, service worker, logos and hero image
```

All catalogue, provider and bank data is fetched from the backend; nothing is hardcoded in the frontend.
