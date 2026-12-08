# SwiftParcel – Courier Booking & Tracking System

**SwiftParcel** is a centralized, production-style MERN stack courier booking, dispatch, and real-time tracking platform built for regional logistics operations. It replaces manual phone bookings and error-prone spreadsheets with role-based workspaces, automated fare computation, atomic delivery updates, in-memory hub caching, and non-blocking event-driven background processing.

---

## Problem Statement

Traditional regional courier workflows rely on phone bookings and shared spreadsheets, leading to:
- **No real-time visibility:** Customers cannot independently track parcel milestones.
- **Concurrent update overwrites:** Multiple delivery agents editing shared sheets overwrite each other's status changes.
- **Manual billing errors:** Shipping charges are calculated by hand without consistent rules.
- **Slow peak-hour lookups:** Repeated database queries for regional hub lists degrade responsiveness.
- **Limited operational oversight:** Administrators lack live metrics on parcel throughput, revenue, and system health.

## Main Objectives

1. Provide secure JWT-authenticated portals for **Customers**, **Delivery Agents**, and **Administrators**.
2. Compute shipping charges consistently across frontend live previews and authoritative backend validation.
3. Prevent concurrent agent overwrites using strict status-transition rules and atomic conditional database updates.
4. Accelerate frequent hub directory reads with `node-cache` and automated cache invalidation.
5. Offload non-critical notifications and audit logging using Node.js `EventEmitter`.
6. Optimize initial frontend bundle size via `React.lazy()` and `Suspense` code-splitting on the Agent workspace.

---

## Key Features

### Customer Portal
- Account registration and JWT authentication (`/`, `/register`).
- Customer Dashboard (`/dashboard`) with live parcel KPIs and recent bookings.
- Parcel Booking (`/book`) with operational hub selection, Standard vs Express service tiers, and real-time fare calculation.
- My Parcels (`/my-parcels`) featuring reusable `ParcelCard` components, client-side status filtering (`.filter()` without extra API calls), and confirmation-guarded cancellation for `booked` parcels.
- Live Public & Authenticated Parcel Tracking (`/track`, `/track/:trackingId`) with milestone timeline.

### Delivery Agent Workspace
- Route-level code-split (`React.lazy` + `Suspense`) Agent Dispatch Panel (`/agent`).
- Searchable dispatch queue filtered by operational status.
- One-step, state-machine-enforced status progression (`booked` → `in-transit` → `out-for-delivery` → `delivered`) with optimistic concurrency protection (`409 Conflict` on stale concurrent updates).

### Administrator Operations Console
- Live Operations Dashboard (`/admin`) backed by MongoDB aggregations (users, active hubs, parcels, net revenue by tier, status distribution, cache hit/miss telemetry, and EventEmitter activity feed).
- Hub Management (`/admin/hubs`) to create, edit, activate/deactivate, or delete hubs with automatic cache invalidation.
- Parcel Management (`/admin/parcels`) and Account/Agent Management (`/admin/users`).

---

## Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, Vite 8, React Router DOM, Axios, Tailwind CSS v4, Lucide React |
| **Backend** | Node.js, Express 5, Mongoose 9, MongoDB, JSON Web Token (JWT), bcryptjs |
| **Optimization** | `node-cache` (in-memory caching), Node.js `EventEmitter` (async background jobs), `React.lazy` + `Suspense` |

---

## System Architecture

```
┌────────────────────┐      HTTP / JSON (JWT Bearer)      ┌──────────────────────────────┐
│   React + Vite     │ ─────────────────────────────────► │      Express REST API        │
│  Context + Router  │ ◄───────────────────────────────── │  requestLogger / authGuard   │
│  Lazy AgentPanel   │     X-Cache & X-Response-Time      │  authorize(role)             │
└────────────────────┘                                    └──────────────┬───────────────┘
                                                                         │
                                          ┌──────────────────────────────┼──────────────────────────────┐
                                          ▼                              ▼                              ▼
                               ┌────────────────────┐         ┌────────────────────┐         ┌────────────────────┐
                               │    node-cache      │         │      MongoDB       │         │   EventEmitter     │
                               │  Hub TTL 60s cache │         │ User, Hub, Parcel  │         │ Async notifications│
                               │  Hit/Miss telemetry│         │ Atomic updates     │         │ & activity log     │
                               └────────────────────┘         └────────────────────┘         └────────────────────┘
```

---

## Database Schema (MongoDB / Mongoose)

Exact MongoDB collection names used: `User`, `Hub`, `Parcel`.

### `User`
- `name`: `String` (required, 2–80 chars)
- `email`: `String` (required, unique, lowercase, validated)
- `password`: `String` (required, bcryptjs hashed, `select: false`)
- `phone`: `String` (required, validated 10–15 digits)
- `role`: `String` (`'customer' | 'agent' | 'admin'`, default `'customer'`)

### `Hub`
- `name`: `String` (required)
- `city`: `String` (required)
- `pincode`: `String` (required, 6-digit validation)
- `isOperational`: `Boolean` (default `true`)

### `Parcel`
- `trackingId`: `String` (required, unique, uppercase)
- `customerId`: `ObjectId` (ref `User`, required, indexed)
- `originHubId`: `ObjectId` (ref `Hub`, required, indexed)
- `destinationCity`: `String` (required)
- `weightKg`: `Number` (required, minimum `0.1`)
- `serviceType`: `String` (`'standard' | 'express'`, required)
- `charge`: `Number` (required, server-calculated)
- `status`: `String` (`'booked' | 'in-transit' | 'out-for-delivery' | 'delivered' | 'cancelled'`, default `'booked'`)
- `lastUpdatedBy`: `ObjectId` (ref `User`)
- `statusHistory`: Array of `{ status, updatedBy, note, timestamp }`

### Pricing Formula
- Base charge = `₹50`, Per-kg charge = `₹20`
- **Standard:** `Math.round(50 + 20 × weightKg)` (e.g., `2 kg` = `₹90`)
- **Express:** `Math.round((50 + 20 × weightKg) × 1.5)` (e.g., `2 kg` = `₹135`)

---

## Folder Structure

```text
exam/
├── backend/
│   ├── config/db.js
│   ├── controllers/
│   │   ├── adminController.js
│   │   ├── authController.js
│   │   ├── hubController.js
│   │   └── parcelController.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   └── requestLogger.js
│   ├── models/
│   │   ├── Hub.js
│   │   ├── Parcel.js
│   │   └── User.js
│   ├── routes/
│   │   ├── adminRoutes.js
│   │   ├── authRoutes.js
│   │   ├── hubRoutes.js
│   │   └── parcelRoutes.js
│   ├── seed/seedData.js
│   ├── services/
│   │   ├── backgroundService.js
│   │   └── cacheService.js
│   ├── utils/
│   │   ├── calculateCharge.js
│   │   └── generateTrackingId.js
│   ├── app.js
│   └── server.js
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── BrandLogo.jsx
    │   │   ├── ConfirmDialog.jsx
    │   │   ├── LoadingSpinner.jsx
    │   │   ├── NavBar.jsx
    │   │   ├── ParcelCard.jsx
    │   │   ├── ProtectedRoute.jsx
    │   │   ├── Sidebar.jsx
    │   │   └── StatusBadge.jsx
    │   ├── context/
    │   │   ├── AuthContext.jsx
    │   │   └── NotificationContext.jsx
    │   ├── hooks/
    │   │   ├── useAuth.js
    │   │   └── useNotification.js
    │   ├── layouts/
    │   │   ├── AdminLayout.jsx
    │   │   └── CustomerLayout.jsx
    │   ├── pages/
    │   │   ├── AdminDashboard.jsx
    │   │   ├── AgentPanel.jsx
    │   │   ├── BookParcelPage.jsx
    │   │   ├── CustomerDashboard.jsx
    │   │   ├── HubManagement.jsx
    │   │   ├── LoginPage.jsx
    │   │   ├── MyParcelsPage.jsx
    │   │   ├── NotFound.jsx
    │   │   ├── ParcelManagement.jsx
    │   │   ├── RegisterPage.jsx
    │   │   ├── TrackParcelPage.jsx
    │   │   └── UserManagement.jsx
    │   ├── services/
    │   │   ├── api.js
    │   │   ├── authService.js
    │   │   └── parcelService.js
    │   ├── utils/
    │   │   ├── calculateCharge.js
    │   │   └── rolePaths.js
    │   ├── App.jsx
    │   ├── index.css
    │   └── main.jsx
    └── vite.config.js
```

---

## REST API Documentation (`/api/v1`)

### Authentication
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/auth/register` | Public | Register a new customer account |
| `POST` | `/auth/login` | Public | Authenticate user and issue JWT |
| `GET` | `/auth/me` | Authenticated | Return current authenticated user |

### Hubs
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/hubs` | Public | List hubs (`?operational=true` supported), cached with `node-cache` |
| `GET` | `/hubs/:id` | Public | Get hub details by ID (cached) |
| `GET` | `/hubs/cache/stats` | Admin | Inspect cache hits, misses, and average timings |
| `POST` | `/hubs` | Admin | Create a hub and invalidate hub cache |
| `PUT` | `/hubs/:id` | Admin | Update or deactivate a hub and invalidate hub cache |
| `DELETE` | `/hubs/:id` | Admin | Delete unreferenced hub and invalidate hub cache |

### Parcels
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/parcels` | Customer | Book a new parcel (server calculates charge) |
| `GET` | `/parcels/my` | Customer | Fetch authenticated customer's bookings |
| `GET` | `/parcels` | Agent / Admin | List all parcels for dispatch and monitoring |
| `GET` | `/parcels/track/:trackingId` | Public | Sanitized shipment tracking by tracking ID |
| `GET` | `/parcels/:id` | Owner / Agent / Admin | View single parcel details |
| `PATCH` | `/parcels/:id/cancel` | Owner / Admin | Cancel a parcel if status is `booked` |
| `PATCH` | `/parcels/:id/status` | Agent / Admin | Advance status (`booked` → `in-transit` → `out-for-delivery` → `delivered`) |

### Admin
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/admin/dashboard` | Admin | Live statistics, revenue, cache metrics, and activity feed |
| `GET` | `/admin/users` | Admin | List user accounts (`?role=` filter) |
| `POST` | `/admin/users` | Admin | Create customer, agent, or admin account |
| `PUT` | `/admin/users/:id` | Admin | Update user role or profile |
| `DELETE` | `/admin/users/:id` | Admin | Remove unreferenced user account |
| `GET` | `/admin/parcels` | Admin | View all parcels with customer and hub metadata |

---

## Setup & Installation

### 1. Prerequisites
- Node.js v20+
- MongoDB running locally on `127.0.0.1:27017`

### 2. Environment Variables

**`backend/.env`**
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
JWT_SECRET=swiftparcel_dev_super_secret_key_2026
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:5173
CACHE_TTL_SECONDS=60
```

**`frontend/.env`**
```env
VITE_API_URL=http://localhost:5000/api/v1
```

### 3. Install Dependencies & Seed Database
```bash
# Backend
cd backend
npm install
npm run seed

# Frontend
cd ../frontend
npm install
```

### 4. Run Backend and Frontend
```bash
# Terminal 1: Start Express API
cd backend
npm run dev

# Terminal 2: Start Vite React Frontend
cd frontend
npm run dev
```

---

## Demo Credentials (Development Only)

> **Warning:** The following accounts are seeded strictly for local development and evaluation. Never use these credentials in production.

| Role | Email | Password |
|---|---|---|
| **Customer** | `customer@swiftparcel.dev` | `Password@123` |
| **Delivery Agent** | `agent@swiftparcel.dev` | `Password@123` |
| **Admin** | `admin@swiftparcel.dev` | `Password@123` |

---

## Measured Performance & Optimization Results

### 1. In-Memory Hub Caching (`node-cache`, TTL = 60s)
Measured locally against MongoDB (`127.0.0.1:27017`) via `GET /api/v1/hubs`:

| Request Type | `X-Cache` Header | Measured Response Time |
|---|---|---|
| Cold Request (MongoDB query) | `MISS` | `15.219 ms` (avg miss: `6.342 ms`) |
| Subsequent Cached Requests (5-run sample) | `HIT` | `0.138 ms`, `0.093 ms`, `0.050 ms`, `0.061 ms`, `0.048 ms` (avg hit: `0.078 ms`) |
| Post-Mutation Request (after `POST /api/v1/hubs`) | `MISS` | Cache automatically invalidated and refreshed |

- **Observed speedup:** Average cached read (`0.078 ms`) vs average uncached MongoDB read (`6.342 ms`) = **~81× faster** (~195× faster than the cold 15.219 ms query).

### 2. Asynchronous Background Processing (`EventEmitter`)
- `parcel:booked`, `parcel:statusUpdated`, `parcel:cancelled`, and `hub:mutated` events are emitted via `CourierEventBus` (`backend/services/backgroundService.js`) and processed asynchronously with `setImmediate` + error isolation.
- API requests return HTTP `200`/`201` immediately without awaiting notification or activity-log tasks.

### 3. React Lazy Loading (`React.lazy` + `Suspense`)
Measured with `npm run build` (`vite v8.4.1`) before and after code-splitting `AgentPanel`:

| Build | Main JS Bundle | Agent Chunk |
|---|---|---|
| Before Lazy Loading | `430.70 kB` (`125.86 kB` gzip) | Not separated |
| After Lazy Loading | `425.22 kB` (`126.01 kB` gzip) | `AgentPanel-AYOYVtR_.js` — `8.63 kB` (`2.58 kB` gzip) |

- When a customer or admin signs in, only the main bundle is downloaded. The `AgentPanel` chunk is fetched on demand only when `/agent` is navigated to.

### Verifying Lazy Loading in Browser DevTools (Slow 3G)
1. Build and preview the production bundle (`cd frontend && npm run build && npm run preview`).
2. Open Chrome DevTools → **Network** tab → filter by **JS** → set throttling to **Slow 3G**.
3. Sign in as a Customer (`/`): observe that `AgentPanel-*.js` is **not** downloaded.
4. Sign in as an Agent (`agent@swiftparcel.dev`) and navigate to `/agent`: observe the `"Loading agent tools..."` Suspense fallback while `AgentPanel-*.js` (`8.63 kB`) downloads on demand.

---

## Future Enhancements
- Real-time WebSocket / Server-Sent Events (SSE) push notifications for live parcel tracking updates.
- Automated PDF shipping label & thermal barcode receipt generation.
- Role-specific hub assignment and route optimization for regional delivery agents.

---

## Task 3 – Express REST API, Middleware Pipeline and JWT Authentication

### Backend Architecture & Middleware Pipeline
Requests flow sequentially through the Express middleware pipeline configured in `backend/app.js`:

1. **`requestLogger` (`middleware/requestLogger.js`)**: Captures `process.hrtime.bigint()` start time, hooks `res.on('finish')`, and logs `[METHOD] [PATH] [STATUS] [RESPONSE-TIME ms]` (e.g., `[POST] [/api/v1/auth/login] [200] [60 ms]`).
2. **`express.json()`**: Parses incoming JSON request bodies (`1mb` limit).
3. **`cors()`**: Configures cross-origin headers for the React frontend.
4. **API Routers (`/api/v1/auth`, `/api/v1/hubs`, `/api/v1/parcels`, `/api/v1/admin`)**:
   - `authGuard` (`middleware/authGuard.js`): Verifies `Authorization: Bearer <token>` using `process.env.JWT_SECRET` and attaches `{ id: decoded.id, role: decoded.role }` to `req.user` (returning `401` without leaking internal JWT errors).
   - `authorize(...roles)` (`middleware/authorize.js`): Enforces role-based access control (`401` if unauthenticated, `403` if role is unauthorized).
   - `validateParcel` (`middleware/validateParcel.js`): Runs before `bookParcel` on `POST /api/v1/parcels` to reject missing `originHubId`, empty `destinationCity`, invalid `weightKg < 0.1`, or invalid `serviceType` with `400` before any MongoDB query runs.
5. **`notFound` (`middleware/notFound.js`)**: Catches unknown routes with HTTP `404` `{ "success": false, "message": "Route not found" }`.
6. **`errorHandler` (`middleware/errorHandler.js`)**: Registered last; maps Mongoose `CastError` (`400`), `ValidationError` (`400`), and duplicate key `11000` (`409`) to structured JSON, and returns `{ "success": false, "message": "Internal server error" }` for unexpected `500` errors without stack traces.

### JWT Authentication & Role-Based Access Control
- **Registration (`POST /api/v1/auth/register`)**: Validates fields, returns `409` on duplicate email, hashes passwords via `bcryptjs` in `User.js`, and **always forces `role: "customer"`** (ignoring any client-supplied `role`).
- **Login (`POST /api/v1/auth/login`)**: Verifies password with `bcrypt.compare()`, signs a JWT containing `{ id, role }` with **`expiresIn: "1h"`** (`3600s`), and returns `{ success, message, token, user }` without the password hash.
- **Agent Provisioning**: Agents cannot self-register via `/auth/register`; agent accounts are created via MongoDB Compass (`User` collection → set `role: "agent"`) or the secure seed script (`backend/seed/seedData.js`).

### Task 3 API Endpoint Summary
| Method | Endpoint | Access | Success Code |
|---|---|---|---|
| `POST` | `/api/v1/auth/register` | Public | `201` |
| `POST` | `/api/v1/auth/login` | Public | `200` |
| `GET` | `/api/v1/hubs` | Public | `200` |
| `PATCH` | `/api/v1/hubs/:id` | Agent (`authorize('agent')`) | `200` |
| `POST` | `/api/v1/parcels` | Customer (`authGuard → authorize('customer') → validateParcel`) | `201` |
| `GET` | `/api/v1/parcels/my` | Customer (`authorize('customer')`) | `200` |
| `PATCH` | `/api/v1/parcels/:id/cancel` | Customer + Owner (`403` for other customers) | `200` |
| `PATCH` | `/api/v1/parcels/:id/status` | Agent (`authorize('agent')`) | `200` |

### HTTP Status Codes
| Code | Meaning | Usage |
|---|---|---|
| `200` | OK | Successful login, GET, hub toggle, cancellation, or status update |
| `201` | Created | Successful customer registration or parcel booking |
| `400` | Bad Request | Validation failure, inactive hub, invalid ObjectId, or invalid status transition |
| `401` | Unauthorized | Missing, malformed, invalid, or expired JWT; invalid login credentials |
| `403` | Forbidden | Insufficient role or attempting to cancel another customer's parcel |
| `404` | Not Found | Missing hub/parcel or unknown API route |
| `409` | Conflict | Duplicate email/tracking ID or concurrent agent update |
| `500` | Internal Server Error | Unexpected server failure |

### Postman Collection & Measured API Test Results (`25/25` Passed)
Importable Postman v2.1 collection: `backend/postman/SwiftParcel_Task3_API_Testing.postman_collection.json` (collection name: **SwiftParcel – Task 3 API Testing**).

All 25 test cases were executed against the live Express + MongoDB server:
- **Authentication (5/5)**: Valid register (`201`), duplicate email (`409`), register with `role: "admin"` forced to `customer` (`201`), valid login with 1h JWT (`200`), invalid password (`401`).
- **Middleware (5/5)**: Missing JWT (`401`), invalid JWT (`401`), expired JWT (`401`), customer calling `PATCH /hubs/:id` (`403`), unknown route (`404`).
- **Hubs (5/5)**: `GET /hubs` (`200`), agent toggles hub `isOperational` (`200`), customer toggles hub (`403`), invalid hub ID (`400`), missing hub ID (`404`).
- **Parcels (10/10)**: Valid 2 kg express booking → `₹135` (`201`), missing `destinationCity` (`400`), invalid `weightKg` (`400`), invalid `serviceType` (`400`), inactive hub booking (`400`), `GET /parcels/my` (`200`), cancel own `booked` parcel (`200`), cancel another customer's parcel (`403`), agent updates `booked → in-transit` (`200`), invalid transition `in-transit → delivered` (`400`).

### Richardson Maturity Model
- **Level 2 – HTTP Verbs and Resources**: The SwiftParcel API uses resource-based URLs (`/api/v1/auth`, `/api/v1/hubs`, `/api/v1/parcels`) and appropriate HTTP methods such as `GET`, `POST`, and `PATCH`, with meaningful HTTP response codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`).
- **Level 3 is not claimed**: The API does not yet implement HATEOAS hypermedia links that guide clients through available actions.

---

## Task 4 – MongoDB + Mongoose

### MongoDB Connection & Collections
- Connection is managed in `backend/config/db.js` via `mongoose.connect(process.env.MONGO_URI)` (`mongodb://127.0.0.1:27017/swiftparcel`).
- `backend/server.js` awaits `connectDB()` before calling `app.listen()`, ensuring requests are never accepted before MongoDB connects.
- Database `swiftparcel` uses three reconciled collections: **`Customer`**, **`Hub`**, and **`Parcel`** (all configured with `{ timestamps: true }`).

### Mongoose Schemas & Validation
1. **`Customer` (`backend/models/Customer.js`)**:
   - `name` (`String`, required), `email` (`String`, required, unique, lowercase), `password` (`String`, required, `select: false`, hashed via `bcryptjs` pre-save hook), `phone` (`String`), `role` (`'customer' | 'agent' | 'admin'`, default `'customer'`).
   - Login explicitly queries `.select('+password')`; `toJSON` strips `password` and `__v`. Public `/auth/register` always assigns `role: 'customer'`.
2. **`Hub` (`backend/models/Hub.js`)**:
   - `name` (`String`, required), `city` (`String`, required), `pincode` (`String`, required, validated with `/^[0-9]{6}$/`), `isOperational` (`Boolean`, default `true`).
3. **`Parcel` (`backend/models/Parcel.js`)**:
   - `trackingId` (`String`, required, unique), `customerId` (`ObjectId`, ref `'Customer'`, required), `originHubId` (`ObjectId`, ref `'Hub'`, required), `destinationCity` (`String`, required), `weightKg` (`Number`, required, `min: 0.1`, `max: 30`), `serviceType` (`'standard' | 'express'`, default `'standard'`), `charge` (`Number`, `min: 0`), `status` (`'booked' | 'in-transit' | 'out-for-delivery' | 'delivered' | 'cancelled'`, default `'booked'`).
   - **Mandatory Compound Index**: `parcelSchema.index({ customerId: 1, createdAt: -1 })` optimizes `GET /api/v1/parcels/my` customer history queries (populated via `.populate('originHubId', 'name city')`).

### Hub Seeding & MongoDB Compass Verification
- Run `node seed/seedHubs.js` inside `backend/` to idempotently insert the 3 regional hubs (`Ahmedabad Central Hub` `380001` active, `Surat Distribution Hub` `395003` active, `Vadodara Regional Hub` `390001` inactive) without creating duplicates on re-runs, then close the connection.
- **Verify in MongoDB Compass**: Connect to `mongodb://127.0.0.1:27017`, open database `swiftparcel`, inspect collections `Customer`, `Hub`, and `Parcel`, and check the **Indexes** tab on `Parcel` to confirm `customerId_1_createdAt_-1`.

### Business Rules
- **Server-Side Pricing (`backend/utils/calculateCharge.js`)**: `Standard = Math.round(50 + 20 × weightKg)`, `Express = Math.round((50 + 20 × weightKg) × 1.5)`. Any client-supplied `charge` is ignored.
- **Unique Tracking ID (`backend/utils/generateTrackingId.js`)**: Generates `SP` + millisecond timestamp + 2 random digits (e.g. `SP179671868148899`) with existence checks and duplicate-key retry handling.
- **Booking (`POST /api/v1/parcels`)**: Validates payload, verifies `originHubId` exists and `isOperational === true` (returns `400` if missing or inactive), computes charge, saves parcel, and emits `parcel-booked`.
- **Cancellation (`PATCH /api/v1/parcels/:id/cancel`)**: Owner-only (`403` for other customers, `404` if missing), allowed only when `status === 'booked'` (`400` otherwise).
- **Forward-Only Status Transitions (`PATCH /api/v1/parcels/:id/status`)**: Agent-only using `FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered']` where `newIndex === currentIndex + 1`, persisted via atomic `findOneAndUpdate({ _id, status: previousStatus }, ...)` to prevent concurrent overwrites.

### Mongoose Error Handling (`backend/middleware/errorHandler.js`)
- `ValidationError` → HTTP `400` `{ success: false, message: "Validation failed", errors: [...] }`
- Duplicate key (`11000`) → HTTP `409` (`"Email already registered"` or `"Duplicate value for <field>"`)
- `CastError` → HTTP `400` `{ success: false, message: "Invalid resource ID" }`
- Unexpected error → HTTP `500` `{ success: false, message: "Internal server error" }`

**Actual Database Error Example Captured:**
- Inserting a `Hub` with invalid 3-digit pincode `'123'` triggered Mongoose `ValidationError`:
  ```json
  {
    "success": false,
    "message": "Validation failed",
    "errors": ["Pincode must be a valid 6-digit number"]
  }
  ```
- Registering an existing email (`customer@swiftparcel.dev`) returned HTTP `409`:
  ```json
  {
    "success": false,
    "message": "Email already registered"
  }
  ```

---

## Task 5 – Caching

- Implemented in `backend/services/cacheService.js` using `node-cache` with a **60-second TTL** (`stdTTL: 60`) and single cache key **`hubs:all`**.
- `GET /api/v1/hubs` returns `X-Cache: MISS` after querying MongoDB and storing `hubs:all`, and `X-Cache: HIT` on subsequent cached reads.
- `PATCH /api/v1/hubs/:id` updates `isOperational` in MongoDB and only then calls `cache.del('hubs:all')`, forcing the next `GET /api/v1/hubs` to return `X-Cache: MISS` with fresh hub data.

### Measured `GET /api/v1/hubs` Response Times (3 MISS + 3 HIT)
Measured locally against `127.0.0.1:27017` (invalidating `hubs:all` via `PATCH /api/v1/hubs/:id` before MISS 2 and MISS 3):

| Request | Cache Status | Server Response Time | Client Round-Trip |
|---|---|---|---|
| MISS 1 | `MISS` | `3.547 ms` | `6.02 ms` |
| MISS 2 | `MISS` | `1.806 ms` | `3.46 ms` |
| MISS 3 | `MISS` | `1.161 ms` | `2.27 ms` |
| HIT 1 | `HIT` | `0.104 ms` | `1.06 ms` |
| HIT 2 | `HIT` | `0.036 ms` | `1.08 ms` |
| HIT 3 | `HIT` | `0.059 ms` | `1.16 ms` |

- **Average MISS:** `(3.547 + 1.806 + 1.161) / 3 = 2.171 ms` (client round-trip: `3.92 ms`)
- **Average HIT:** `(0.104 + 0.036 + 0.059) / 3 = 0.066 ms` (client round-trip: `1.10 ms`)
- **Interpretation:** Cached requests respond significantly faster because the server returns frequently requested hub data directly from in-memory `node-cache` rather than executing a MongoDB query on every request.

---

## Task 5 – Event-Driven Processing

- **Shared Emitter (`backend/events/parcelEvents.js`)**: Exports a single shared `ParcelEvents` instance extending `node:events` `EventEmitter`.
- **Async Listener (`backend/listeners/notificationListener.js`)**: Registered once at startup in `backend/server.js`; listens for `'parcel-booked'` (`{ trackingId, destinationCity, customerEmail }`), logs `[NOTIFY] start`, awaits a simulated 2-second SMS delay, logs `[NOTIFY] done`, and wraps execution in `try/catch` + `error` listener so failures never crash the server.
- **Non-Blocking Booking**: `POST /api/v1/parcels` emits `'parcel-booked'` after saving the parcel and returns HTTP `201` immediately without awaiting the 2-second simulation.

### Actual Captured Terminal Sequence
```text
[POST] [/api/v1/parcels] [201] [12 ms]
[NOTIFY] start - 2026-12-08T08:31:21.498Z - SP179671868148899
[NOTIFY] done - 2026-12-08T08:31:23.503Z - SP179671868148899
```
The HTTP `201` response completed in `12 ms`, while the simulated notification finished asynchronously `2.005` seconds later.

---

## Task 5 – Scaling Analysis

Running three SwiftParcel instances behind a load balancer breaks `node-cache` because each instance holds an isolated local cache—invalidating `hubs:all` on Instance A leaves stale hub data on Instances B and C—and breaks in-process `EventEmitter` because events stay trapped in the emitting process and are lost on crashes. To maintain stateless backend services where any instance can handle any request consistently, replace `node-cache` with a shared **Redis** cache (centralized invalidation) and replace `EventEmitter` with a durable message queue (**RabbitMQ** or **Redis-based queues** like BullMQ) consumed by dedicated background workers.
