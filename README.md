# Nextmart

Nextmart is a responsive digital-product marketplace concept for independent creators and the people looking for their next good idea. This repository contains the Next.js App Router frontend.

## Features

- Premium responsive storefront with light and dark themes, responsive navigation, and reusable product cards.
- Explore catalog with URL-synced search, category/type/rating/price filters, sorting, pagination, and empty states.
- Product detail pages, local wishlist feedback, local cart state, checkout redirect UI, and payment outcome routes.
- Responsive, role-aware buyer, seller, and admin dashboards with API-driven charts, product uploads, reviews, moderation, orders, and profile/application flows.
- Better Auth email/password and Google sign-in client, including password validation and session-aware profile loading.
- AI product finder wired to a backend endpoint with response validation, loading state, and graceful failure.
- Creator, seller, about, contact, privacy, and terms pages, plus global loading, error, and not-found states.

## Getting started

```bash
npm install
Copy-Item .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Backend integration

The repository does not include the marketplace/authentication backend. Set these public origins in `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_AUTH_URL=http://localhost:3001/api/auth
```

The frontend expects:

- Better Auth at `NEXT_PUBLIC_AUTH_URL`, with email/password and Google social login configured by the backend.
- `GET {NEXT_PUBLIC_API_URL}/api/home` returning `{ "featured": Product[], "trending": Product[], "creators": Creator[], "reviews": Review[] }`. Supply at least four verified reviews for the home page.
- `GET /api/products` with `search`, `category`, `creator`, `type`, `minPrice`, `maxPrice`, `rating`, `sort`, `page`, and `limit`; product detail is `GET /api/products/:slug`. List endpoints return `{ "items": [...], "total": 0 }`.
- Buyer: `/api/dashboard/overview?role=buyer`, `/api/orders/mine`, `/api/reviews/mine`, `/api/reviews/eligible-products`, `POST /api/reviews`, `PATCH|DELETE /api/reviews/:id`, and `/api/orders/:id/download`. Account name and image are updated through Better Auth's `updateUser` client action.
- Seller: `/api/dashboard/overview?role=seller`, `/api/products/mine`, `POST /api/products` (multipart form data), `/api/products/:id`, `/api/seller/sales`, `/api/seller/earnings`, `/api/seller/reviews`, `/api/seller/reviews/:id`, and `POST /api/seller/applications`.
- Admin: `/api/dashboard/overview?role=admin`, `/api/admin/users`, `/api/admin/seller-applications`, `/api/admin/products`, `/api/admin/orders`, `/api/admin/payments`, `/api/admin/reviews`, with record actions sent to the matching `/:id` routes.
- `POST {NEXT_PUBLIC_API_URL}/api/ai/recommend` with `{ "need": "..." }`, returning `{ "products": Product[] }`.
- `POST {NEXT_PUBLIC_API_URL}/api/checkout` with `{ "productId": "..." }`, returning `{ "checkoutUrl": "https://..." }`. Include Stripe's Checkout Session ID as `session_id` in the success URL; `POST /api/checkout/verify` accepts it and returns `{ "status": "paid" }` only after server-side verification. Keep Stripe secrets, session creation, webhook validation, and download authorization on the backend.

`Product` records use the fields in `src/lib/catalog.ts`; `Creator` and `Review` use the fields rendered in `src/components/home-page.tsx`. Cross-origin API requests need credentialed CORS, and Better Auth and marketplace endpoints must agree on session cookies and role claims.

With `NEXT_PUBLIC_API_URL` unset, home, catalog, and product pages use the small presentation preview in `src/lib/catalog.ts`; dashboard and transaction features still require a backend. When an API is configured but unavailable or returns an invalid response, the UI shows an error rather than falling back to fabricated marketplace records.

The privacy and terms pages are starter copy, not production legal documents. Have them reviewed and updated for the actual service and jurisdiction before launch. This repository still contains no marketplace/authentication backend, OAuth credentials, Stripe credentials, or deployment configuration; the documented routes are frontend integration contracts, not server implementations. No dashboard metrics are fabricated.

## Main packages

- Next.js 16, React 19, TypeScript, Tailwind CSS 4
- Framer Motion, Lucide React
- Better Auth client
- react-hot-toast
- Recharts

## Scripts

- `npm run dev` — local development
- `npm run lint` — ESLint
- `npm run build` — production build
