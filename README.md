# Bechedaw.com

[![CI](https://github.com/aksaN000/bechedaw-client/actions/workflows/ci.yml/badge.svg)](https://github.com/aksaN000/bechedaw-client/actions/workflows/ci.yml)

**Bechedaw.com** (বেচে দাও, "sell it on") is a community marketplace for pre-owned goods in Bangladesh. Buyers find phones, furniture, bikes, books and more from sellers who have been verified by an admin, pay by card, and track the order until it arrives. Sellers list what they no longer use, and every listing is checked before it goes live.

Pre-owned, well loved, nearby. পুরনো জিনিস, নতুন ঠিকানা।

**Live site:** https://bechedaw-bd.vercel.app

**Server repository:** https://github.com/aksaN000/bechedaw-server

<p align="center">
  <img src="docs/screenshots/home.webp" width="100%" alt="Home page with the assistant card and the promise tags" />
</p>

| Browse with filters | A listing |
|---|---|
| ![Browse page with category, condition and location filters](docs/screenshots/browse.webp) | ![Listing page with photos, price, the verified seller and Buy now](docs/screenshots/detail.webp) |
| **The assistant, asked about an item** | **Seller dashboard** |
| ![The assistant panel answering whether a listing's price is fair](docs/screenshots/assistant.webp) | ![Seller dashboard with sales, revenue by month and recent orders](docs/screenshots/seller.webp) |

<details>
<summary>More screenshots</summary>

| Admin overview | My Orders |
|---|---|
| ![Admin overview with buyers, sellers, listings, revenue and review queues](docs/screenshots/admin.webp) | ![Buyer's orders table with payment and delivery status](docs/screenshots/orders.webp) |
| **Categories** | **About: why it exists** |
| ![Shop by category with photos and counts](docs/screenshots/categories.webp) | ![About page comparing a buy-and-sell group with Bechedaw](docs/screenshots/about.webp) |

</details>

## Why it exists

Most second-hand buying in Bangladesh still happens in crowded social media groups. Posts are buried within minutes, prices hide behind "inbox me", sellers are unknown, payment is cash or a mobile transfer to a stranger, and there is no record when something goes wrong. Bechedaw keeps the bargains and the neighbourly feel, and adds verified sellers, moderated listings, card payments that are checked on the server, and reviews that only real buyers can write.

## Try it

The login page has buttons that fill in the demo accounts:

| Demo account | Email | Password |
|---|---|---|
| Buyer | buyer@bechedaw.demo | Demo@1234 |
| Seller (approved) | seller@bechedaw.demo | Demo@1234 |
| Seller (waiting for approval) | pending@bechedaw.demo | Demo@1234 |

For admin access, email [habitben34@gmail.com](mailto:habitben34@gmail.com) and the login will be shared with you.

Payments run in Stripe test mode, so no real money moves. Use the test card `4242 4242 4242 4242` with any future expiry date (for example `12/34`), any 3-digit CVC and any name.

## How each role works

### Buyer

Anyone who signs up with "I want to buy", and anyone who signs in with Google, is a buyer. A buyer can:

- search and filter listings, save them to a wishlist and get a notice when a saved item's price drops;
- buy an item: it is held for them for 30 minutes while they pay on Stripe's page;
- follow each order through confirmed, shipped and delivered, mark it delivered when it arrives, download a receipt, and review the seller once;
- see their spending, payments and reviews in the dashboard;
- apply to become a seller.

### Seller

Signing up with "I want to sell" creates a seller account that is waiting for approval. It can log in and buy, but cannot list anything until the seller sends their shop name, a description and a photo of their NID or another ID, and an admin approves it. A buyer can apply the same way from Become a Seller.

An approved seller can create listings (pending until an admin approves them), edit or delete them, see sales and mark them shipped and delivered, cancel a paid order with a refund, follow revenue and orders on charts, read their reviews, and still buy from other sellers under My Purchases.

### Admin

The admin dashboard shows platform totals and trends, and lets an admin:

- search users, see their orders, ban or unban them, and make a buyer a seller;
- review seller applications with the ID document, approve or reject them with a reason, and suspend or ban sellers;
- approve or reject listings, feature the best ones and remove anything that breaks the rules;
- manage categories, which cannot be deleted while listings use them;
- search orders by ID, item, buyer or seller, filter by status, payment and date, and refund orders;
- see every transaction with its buyer, seller, amount, method and status;
- remove abusive or fake reviews.

Every decision that affects someone (approval, rejection, removal, refund, suspension) sends them a notification with the reason.

## Architecture

```mermaid
flowchart LR
  user([Browser]) --> site["Next.js site<br/>Vercel, Mumbai"]
  site -- "Better Auth sessions<br/>and Google sign-in" --> db[("MongoDB Atlas")]
  site -- "REST with a short-lived JWT" --> api["Express API<br/>Vercel, Mumbai"]
  api -- "verifies the JWT with<br/>the site's public keys" --> site
  api --> db
  api -- "Checkout and refunds" --> stripe["Stripe"]
  stripe -- "webhook confirms payment" --> api
  api -- "assistant with<br/>listing search tools" --> gemini["Google Gemini"]
  api -- "photo uploads" --> imgbb["imgbb"]
```

The site signs people in with Better Auth and hands the browser a short-lived JWT. The API checks that token against the site's public keys, so the two apps never share a secret. A payment only counts once the Stripe webhook (or a server-side check of the session) confirms it, and the assistant can only name listings its search tool actually returned.

## Key features

- **Server-side search:** title and description search, category, condition, price range and location filters, sorting by newest, price and views, and pagination, all as MongoDB queries on the server. The filters live in the URL, so a search can be shared or refreshed.
- **Safe checkout:** the price is read from the database, the item is held for one buyer at a time, each Stripe payment is recorded once, and if two payments race for the same item the second is refunded automatically.
- **Moderation that stays fair:** editing a live listing's photos or details sends it back to review, but lowering only the price keeps it live.
- **Seller trust:** a rating with a star breakdown, completed sales and a public shop page for every verified seller.
- **Bechedaw Assistant:** describe what you need ("a laptop for university under 20,000 taka") and it searches the real listings and shows them as cards. It never makes up listings or prices, and it answers questions about buying, selling, payments and refunds. It can also be opened from a listing to ask about that item.
- **Dashboards with charts:** spending, revenue, orders, new listings and approval trends, all calculated by MongoDB aggregation pipelines on the server.
- **Notifications** for orders, approvals, price drops, refunds and reviews, with an unread count in the header.
- **Receipts** for paid orders that can be printed or saved as PDF.
- **Light and dark themes**, responsive from phones to wide screens, with motion that respects reduced-motion settings.

## Pages

- **Public:** Home, Browse listings, Listing details, Categories, Seller shop, Bechedaw Assistant, About, Contact, Terms and safety, Photo credits, Login, Register.
- **Buyer:** Dashboard, My Orders and order details, Wishlist, My Reviews, Payments, Become a Seller, Profile.
- **Seller:** Dashboard, My Listings, Create and Edit listing, My Sales and sale details, Sales Payments, Reviews, My Purchases, Wishlist, Profile.
- **Admin:** Dashboard, Users and user details, Sellers and applications, Listings, Categories, Orders and order details, Transactions, Reviews.
- Checkout, payment result, receipt, loading, error, not found and not allowed pages.

Private pages are checked on the server, so refreshing a dashboard keeps you logged in, and opening another role's page sends you to the right place.

## Tech stack

- Next.js 16 (App Router) with TypeScript and the React Compiler
- Tailwind CSS 4 and shadcn/ui
- Better Auth with the MongoDB adapter and the JWT plugin
- react-hook-form and zod for forms
- Recharts for charts, Framer Motion for motion, sonner for toasts

## npm packages

| Package | Used for |
|---|---|
| `next`, `react`, `react-dom` | The app |
| `better-auth`, `mongodb` | Sign up, log in, sessions and JWTs, stored in MongoDB |
| `react-hook-form`, `@hookform/resolvers`, `zod` | Forms and validation |
| `radix-ui`, `shadcn`, `class-variance-authority`, `cn`, `tw-animate-css` | UI components and styling |
| `lucide-react` | Icons |
| `recharts` | Dashboard charts |
| `framer-motion` | Section animations |
| `sonner` | Toast messages |
| `next-themes` | Light and dark theme |

## Tests

`npm test` runs the unit tests in `tests/` with Node's built-in test runner: taka formatting, time-ago labels, order ids, initials, role-based dashboard routing and the query-string builder. CI runs them, along with the typecheck and lint, on every push.

## Running locally

1. Start the API from the `bechedaw-server` repository (it runs on port 5100).
2. Copy `.env.example` to `.env.local` and fill in the values.
3. Install, create the admin and demo accounts, then run:

```bash
npm install
npm run demo-users
npm run dev               # http://localhost:3100
```

Then run `npm run seed` in the server to add the sample listings, orders and reviews.

| Variable | Purpose |
|---|---|
| `MONGODB_URI`, `DB_NAME` | The same MongoDB database as the API |
| `BETTER_AUTH_SECRET` | A long random string |
| `BETTER_AUTH_URL` | The site's own URL |
| `NEXT_PUBLIC_API_URL` | The API's URL |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `NEXT_PUBLIC_GOOGLE_LOGIN` | Optional Google sign-in (set `NEXT_PUBLIC_GOOGLE_LOGIN=on` to show the button) |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `DEMO_PASSWORD` | Used by `npm run demo-users` |

## Photo credits

The sample listing photos are freely licensed images from Wikimedia Commons (public domain, CC0, CC BY and CC BY-SA). Each photo's author, licence and source are listed on the site's [Photo credits](/credits) page and in `src/data/photo-credits.json`.

## License

[MIT](LICENSE)
