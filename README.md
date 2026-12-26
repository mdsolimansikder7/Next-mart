<div align="center">

# 🛍️ Nextmart

**A digital product marketplace for independent creators and buyers**

### 🌐 [Live Demo](https://next-mart-eta.vercel.app/) · ⚙️ [Backend API](https://next-mart-server-phi.vercel.app/)

</div>

> This repository contains the **frontend** (Next.js App Router). The backend is deployed separately: [Backend API](https://next-mart-server-phi.vercel.app/).

## ✨ Features

- 🎨 Responsive storefront with light and dark themes
- 🔍 Explore page with search, filters, sorting and pagination
- 📦 Product details, wishlist feedback, cart and checkout flow
- 🤖 AI Product Finder that recommends products based on your need
- 🔐 Email/password and Google sign-in with Better Auth
- 📊 Role-based dashboards for Buyer, Seller and Admin with charts
- 🧑‍💼 Seller application, product upload, reviews and order management

## 🧰 Tech Stack

| Area | Tools |
| --- | --- |
| Framework | Next.js 16, React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS 4 |
| Animation and icons | Framer Motion, Lucide React |
| Authentication | Better Auth (client) |
| Charts and alerts | Recharts, React Hot Toast |

## 🚀 Getting Started

```bash
git clone https://github.com/mdsolimansikder7/Next-mart.git
cd Next-mart
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

## 🔑 Environment Variables

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_AUTH_URL=http://localhost:5000/api/auth
NEXT_PUBLIC_IMGBB_API_KEY=your_imgbb_api_key
```

To use the deployed backend instead, replace `http://localhost:5000` with `https://next-mart-server-phi.vercel.app` in both URLs.

Without `NEXT_PUBLIC_API_URL`, the home, catalog and product pages show preview data. Dashboards and payments need a running backend.

## 📁 Project Structure

```
src/
├── app/          # Pages and routes
├── components/   # Reusable UI components
└── lib/          # API, auth and catalog helpers
```

## 🔌 Main API Endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/products/featured` | Featured products |
| GET | `/api/products/trending` | Trending products |
| GET | `/api/products` | Product list with filters |
| GET | `/api/products/:slug` | Product details |
| POST | `/api/ai/recommend` | AI recommendations |
| POST | `/api/payments/create-checkout-session` | Start checkout |
| POST | `/api/checkout/verify` | Verify payment |

## 📜 Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm start` | Run the production build |
| `npm run lint` | Check code with ESLint |

## 👨‍💻 Author

**Md. Soliman Sikder**

[GitHub](https://github.com/mdsolimansikder7) · [LinkedIn](https://www.linkedin.com/in/md-soliman-sikder-b17887237)
