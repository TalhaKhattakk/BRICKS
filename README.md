# BRICKS - Brick Manufacturing Management System

A full-stack system for running a brick factory: customers request quotes online, and staff manage orders, production, stock, deliveries, finance and people from one dashboard.

**Live demo: [bricks-talha.vercel.app](https://bricks-talha.vercel.app/login)**

> A portfolio project. The company, people and figures are fictional.

## Try it without an account

Open the [login page](https://bricks-talha.vercel.app/login) and choose **Explore as Admin** or **Explore as Customer**. Each visitor gets a private copy of realistic sample data that can be changed freely and is deleted after two hours, or as soon as they leave the demo.

A good first tour: place an order as the customer, switch to the admin, set a price and mark it *Delivered*. The sale, the income in Finance, the stock level and the customer's order history all update.

![Dashboard](docs/dashboard.webp)

| Production | Order handling |
| --- | --- |
| ![Production log and batch tracker](docs/production.webp) | ![Pricing an order](docs/order-edit.webp) |

## What it does

- **Customers:** product catalog, quote requests, order history with status and price, contact form, account with email verification and password reset.
- **Admins:** dashboard with live figures, orders, sales, production with a batch tracker, products, transport, workers, suppliers, finance, messages, search across everything, and settings.
- **Linked records:** accepting an order creates a sale, delivering it records the income, and undoing a delivery reverses it.
- **Reports:** sales, production, finance and payroll as PDF or CSV.
- **Works on phones**, including the whole admin area.

## Built with

React 19, Vite, Tailwind CSS, Recharts and Framer Motion on the front end. Node.js, Express 5, MongoDB with Mongoose, and Zod on the back end.

```mermaid
flowchart LR
  Browser -->|pages and /api, same address| Express
  Express --> Guards[Headers, rate limits, session]
  Guards --> Store{Who is asking?}
  Store -->|real user| Live[(Main database)]
  Store -->|demo visitor| Demo[(Demo database, one sandbox per visitor)]
```

Route handlers never touch the database directly. They use a store chosen from the visitor's session. For a demo visitor, every query in that store is limited to their own sandbox, so demo and real data cannot mix.

## Run it locally

You need Node.js 22.12 or newer and MongoDB.

```bash
git clone https://github.com/TalhaKhattakk/BRICKS.git
cd BRICKS/backend
npm install
cp .env.example .env   # then set JWT_SECRET, as explained in the file
npm run seed           # adds the product catalog
npm run dev
```

In a second terminal:

```bash
cd BRICKS/frontend
npm install
npm run dev
```

Open http://localhost:5173. Without email settings, verification and reset links are printed in the backend console. To make a verified account an admin, run `npm run make-admin -- you@example.com` in `backend`.

## Tests

```bash
cd backend && npm test          # API, security and demo isolation, against a real MongoDB
cd frontend && npm run lint && npm run build
```

The first run downloads a temporary MongoDB. GitHub Actions runs the same checks, plus a dependency audit, on every pull request.

## Put it online

### Vercel

Import the repository and keep the root directory as it is; [vercel.json](vercel.json) does the rest. Vercel serves the built pages, and the API runs as one function. Connect a MongoDB Atlas database, which provides `MONGODB_URI`, and set `JWT_SECRET`. The starting products are added to an empty database automatically.

Add `EMAIL_USER` and `EMAIL_PASS` to send real emails.

### Any Node.js server

One server hosts both the pages and the API:

| Setting | Value |
| --- | --- |
| Build command | `npm run build` |
| Start command | `npm start` |
| Health check | `/api/health` |

Set `NODE_ENV=production`, `JWT_SECRET`, `MONGO_URI`, `CLIENT_URL` (the public address) and `TRUST_PROXY=1`. Add `EMAIL_USER` and `EMAIL_PASS` to send real emails. Everything is described in [backend/.env.example](backend/.env.example).

## Security

- Sessions live in an `HttpOnly`, `SameSite` cookie that page scripts cannot read. Logging out or changing the password ends them on the server.
- Every admin route checks the role on the server, and customers can only read their own orders.
- All input is validated, and unknown fields are dropped.
- Logins, emails, forms and demos are rate limited per visitor, with logins and emails also limited per address.
- Passwords are hashed with bcrypt. Emailed links are single use, expire, and are stored only as hashes.
- A strict Content Security Policy, and no third-party scripts, fonts or trackers.

## License

MIT
