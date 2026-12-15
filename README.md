# PizzaHub

PizzaHub is a responsive pizza ordering and restaurant management platform built for customers, vendors and administrators. The frontend provides discovery, menu filtering, item details, authentication screens, order flows, role-based dashboards and Stripe subscription result pages.

## Important features

- Public landing page with featured items and pizza categories
- Search, category, location and price sorting
- Item details and customer order form
- Better Auth credential and Google sign-in flows
- Vendor menu, order, profile and premium subscription screens
- Customer order overview and cancellation interface
- Admin user, menu and transaction management screens
- Responsive layouts, loading/error states and toast notifications
- Dark/light interface-ready theme foundation and Motion animations

## Technology stack

- Next.js 16 App Router
- React 19
- JavaScript
- Tailwind CSS 4 and HeroUI styles
- Framer Motion
- Lucide React
- Sonner toast notifications
- Recharts-ready dashboard structure
- Better Auth and MongoDB adapter
- Express backend integration via REST API

## Local installation

```bash
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:3000`.

## Environment variables

Create a `.env` file locally. Never commit it.

```env
DATABASE_URI=
MONGODB_DATABASE=pizzahub
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=http://localhost:3000
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
NEXT_PUBLIC_BETTER_AUTH_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:8000
IMGBB_API_KEY=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
```

Stripe secret keys, MongoDB credentials and the ImgBB API key must remain server-side. Menu image uploads use a vendor-authenticated Next.js route handler so the ImgBB key is never sent to the browser. `NEXT_PUBLIC_API_URL` defaults to `http://localhost:8000` during development and must be explicitly configured for production.

## Challenge implementation

### Advanced menu search and sorting

The browse page sends live text search and category/location filters to the backend. Supported sort modes are featured, price ascending and price descending. The public menu data is requested from `GET /api/menu` with these query parameters:

```text
GET /api/menu?search=<name>&category=<category>&location=<location>&sort=price-asc|price-desc
```

### JWT and role verification

The frontend consumes protected APIs through `apiFetch`, which requests a signed Better Auth JWT and sends it as a bearer token alongside browser credentials. The Express backend verifies the token against the Better Auth JWKS endpoint, derives the user ID and role from the verified token, rejects invalid or expired tokens with `401`, and rejects wrong roles or unauthorized resource owners with `403`.

Dashboard routes provide role guards for navigation and loading states, but access control is also enforced by protected backend routes. Recommended middleware flow:

```text
Authorization/Cookie -> JWT verification -> authenticated user -> role middleware -> ownership middleware -> route handler
```

### Stripe premium subscription

The vendor dashboard calls `POST /api/subscription/checkout`. The backend must create the Stripe Checkout Session for the authenticated vendor, redirect to Stripe, and activate Premium only after verified webhook events such as `checkout.session.completed`. Success and cancel pages are presentation routes and never activate subscriptions directly.

## API endpoints used by the frontend

```text
GET    /api/menu
GET    /api/menu/:id
POST   /api/menu
PATCH  /api/menu/:id
DELETE /api/menu/:id
POST   /api/orders
GET    /api/orders
PATCH  /api/orders/:id
PATCH  /api/orders/:id/cancel
PATCH  /api/profile
POST   /api/subscription/checkout
```

`POST /api/uploads/images` is a same-origin Next.js route that checks the vendor session and uploads the submitted image to ImgBB using the server-only `IMGBB_API_KEY`.

## Production checks

- Configure the same public Better Auth URL and API URL used by the deployed frontend.
- Enable CORS only for the exact frontend production origin.
- Ensure private routes and reloads use valid server-side session state.
- Do not trust payment success redirects.
- Keep `.env` files out of Git.
