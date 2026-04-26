# British Auction — RFQ System

A full-stack RFQ (Request for Quotation) platform with British Auction-style bidding, built with Node.js, Express, PostgreSQL, and React.

---

## What it does

- Buyers create RFQs with configurable auction settings
- Suppliers submit bids competitively
- The system automatically extends the auction deadline when bidding activity happens near closing time
- The auction can never extend beyond a forced close time
- All bids are ranked in real time (L1, L2, L3...)
- A full activity log tracks every bid and extension

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React + Vite, Axios, React Router |
| Backend | Node.js, Express |
| Database | PostgreSQL |
| Auth | JWT (jsonwebtoken) + bcryptjs |

---

## Project Structure

```
british-auction/
├── backend/
│   └── src/
│       ├── controllers/       # authController, rfqController, bidController
│       ├── middleware/        # authMiddleware (JWT verify + role check)
│       ├── routes/            # auth.js, rfq.js, bid.js
│       ├── services/          # auctionExtensionService.js (core logic)
│       ├── utils/             # db.js (pg pool), migrate.js
│       └── index.js           # Express app entry point
└── frontend/
    └── src/
        ├── pages/             # Login, Register, RFQList, RFQDetail, CreateRFQ, SubmitBid
        ├── services/          # api.js (axios instance with JWT interceptor)
        └── App.jsx            # Routes
```

---

## Prerequisites

- Node.js v18+
- PostgreSQL 15+

---

## Setup Instructions

### 1. Clone the repo

```bash
git clone <your-repo-url>
cd british-auction
```

### 2. Set up the database

Make sure PostgreSQL is running, then:

```bash
psql -U postgres
```

```sql
CREATE DATABASE british_auction;
\q
```

### 3. Configure the backend

```bash
cd backend
npm install
```

Create a `.env` file in the `backend/` folder:

```
PORT=3001
DATABASE_URL=postgresql://postgres@localhost:5432/british_auction
JWT_SECRET=your_secret_key_here
```

> If your PostgreSQL has a password, use: `postgresql://postgres:yourpassword@localhost:5432/british_auction`

### 4. Run database migrations

```bash
node src/utils/migrate.js
```

You should see: `Migration complete`

### 5. Start the backend

```bash
npm run dev
```

Backend runs on `http://localhost:3001`

### 6. Set up the frontend

Open a new terminal tab:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`

---

## Using the App

### As a Buyer
1. Register with role `buyer`
2. Click **+ Create RFQ**
3. Fill in auction name, bid start/close/forced close times, and British Auction config
4. View incoming bids on the RFQ detail page

### As a Supplier
1. Register with role `supplier`
2. Browse active RFQs
3. Click **Bid** to submit freight, origin, and destination charges
4. Your bid is ranked automatically against other suppliers

---

## API Endpoints

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register as buyer or supplier |
| POST | `/api/auth/login` | Login and receive JWT token |

### RFQs
| Method | Endpoint | Description | Role |
|---|---|---|---|
| POST | `/api/rfqs` | Create a new RFQ | Buyer only |
| GET | `/api/rfqs` | List all RFQs | Any |
| GET | `/api/rfqs/:id` | Get RFQ detail with bids, extensions, logs | Any |

### Bids
| Method | Endpoint | Description | Role |
|---|---|---|---|
| POST | `/api/bids` | Submit a bid | Supplier only |
| GET | `/api/bids/:rfq_id` | List bids for an RFQ | Any |

---

## British Auction Extension Logic

When a bid is submitted, the extension engine runs automatically:

1. Checks if the current time is within the **trigger window** (last X minutes before close)
2. Evaluates the **trigger type**:
   - `bid_received` — any new bid extends the auction
   - `any_rank_change` — extends if any supplier's rank changed
   - `l1_rank_change` — extends only if the lowest bidder (L1) changed
3. If triggered, adds **Y minutes** to the bid close time
4. The new close time **never exceeds** the forced close time
5. Every extension is logged in `auction_extensions` and `activity_log`

---

## Database Schema

| Table | Purpose |
|---|---|
| `users` | Buyers and suppliers with role-based access |
| `rfqs` | RFQ details and British Auction configuration |
| `bids` | Supplier quotes with auto-computed total and rank |
| `auction_extensions` | Log of every time the auction was extended |
| `activity_log` | Full audit trail of all auction events |