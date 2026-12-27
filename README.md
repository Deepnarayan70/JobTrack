# JobTrack

JobTrack is a full-stack **MERN** job application tracking platform built for organizing and managing job and internship applications in a clean, SaaS-style workspace.

Users can register, sign in securely, add and manage applications, update interview progress, search and filter via backend queries, and view real-time dashboard statistics computed with MongoDB aggregation.

### Problem Being Solved
Students and job seekers often track dozens of applications across scattered spreadsheets, notes, and emails—making it hard to remember statuses, interview rounds, or links. JobTrack centralizes everything in one private, searchable, and responsive workspace.

### Architecture Overview
```text
React + Vite + Tailwind CSS (client/)
        │  Axios (withCredentials: true, X-CSRF-Token)
        ▼
Node.js + Express.js MVC API (server/)
        │  Helmet → CORS → Rate Limit → JWT Auth → CSRF → Controllers
        ▼
MongoDB Atlas via Mongoose (jobtrack database: users, applications)
```

---

## Features

- **Secure User Authentication**
  - Registration with full name, email, password, and confirm password validation.
  - Duplicate email detection and secure password hashing using `bcryptjs`.
  - Login issuing a JWT stored in an **HTTP-only cookie** (not `localStorage`).
  - Logout clearing the authentication cookie.
  - Persistent authentication across page refreshes via `GET /api/auth/me`.
  - Protected frontend routes and protected backend API endpoints.
- **Security Hardening**
  - `helmet` security headers.
  - Credentialed CORS configured strictly via `CLIENT_URL`.
  - Double-submit cookie **CSRF protection** (`jobtrack_csrf` cookie + `X-CSRF-Token` header verified with `crypto.timingSafeEqual`) plus `Origin`/`Referer` verification on state-changing requests.
  - Rate limiting (`express-rate-limit`) on login and registration endpoints and general API traffic.
  - Backend input validation, strict URL scheme checks (`http`/`https`), MongoDB `ObjectId` validation, and regex escaping for search queries.
  - Strict per-user data ownership checks on every application endpoint.
- **Dynamic Dashboard**
  - Real-time metrics powered by MongoDB aggregation: **Total Applications**, **Applied**, **Interview**, **Selected**, and **Rejected**.
  - Personalized welcome banner, quick add action, and 5 most recent applications.
  - Clickable stat cards that jump directly to filtered views.
- **Full Job Application Management (CRUD)**
  - Add, view details, edit, delete (with confirmation dialog), and inline status updates.
  - Reusable form modal for both creating and editing applications.
  - Responsive table layout on desktop and card layout on mobile.
- **Server-Side Search & Filtering**
  - Combined backend query filtering by **search** (company, position, location), **status**, **job type**, and **sort order**.

---

## Technology Stack

**Frontend**
- React.js (with Vite)
- Tailwind CSS v4 (`@tailwindcss/vite`)
- React Router DOM
- Axios
- Lucide React

**Backend**
- Node.js
- Express.js
- MongoDB Atlas & Mongoose
- JSON Web Tokens (`jsonwebtoken`)
- `bcryptjs`
- `helmet`, `cors`, `cookie-parser`, `express-rate-limit`, `dotenv`

---

## Folder Structure

```text
JobTrack/
├── client/
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── components/
│   │   │   ├── ApplicationCard.jsx
│   │   │   ├── ApplicationDetailsModal.jsx
│   │   │   ├── ApplicationForm.jsx
│   │   │   ├── ConfirmationDialog.jsx
│   │   │   ├── Layout.jsx
│   │   │   ├── LoadingSpinner.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── StatCard.jsx
│   │   │   ├── StatusBadge.jsx
│   │   │   └── Toast.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── hooks/
│   │   │   └── useAuth.js
│   │   ├── pages/
│   │   │   ├── ApplicationsPage.jsx
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   └── RegisterPage.jsx
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   ├── applicationService.js
│   │   │   └── authService.js
│   │   ├── utils/
│   │   │   └── constants.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── .gitignore
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── applicationController.js
│   │   └── authController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── csrfMiddleware.js
│   │   └── errorMiddleware.js
│   ├── models/
│   │   ├── Application.js
│   │   └── User.js
│   ├── routes/
│   │   ├── applicationRoutes.js
│   │   └── authRoutes.js
│   ├── utils/
│   │   ├── generateToken.js
│   │   └── validators.js
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── server.js
│
├── .gitignore
└── README.md
```

---

## Installation & Setup

### Prerequisites
- Node.js `18+` and `npm`
- A free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster (or local MongoDB instance)

### 1. Clone or Open the Project
```bash
cd JobTrack
```

### 2. Install Backend Dependencies
```bash
cd server
npm install
```

### 3. Install Frontend Dependencies
```bash
cd ../client
npm install
```

### 4. MongoDB Atlas Setup

1. Sign in to [MongoDB Atlas](https://www.mongodb.com/atlas) and create a free **M0 Sandbox** cluster.
2. Open **Database Access** → **Add New Database User** and create a user with a strong password.
3. Open **Network Access** → **Add IP Address** and allow your current IP (for cloud deployments, add your host's outbound IPs or `0.0.0.0/0` only if required).
4. Open **Database** → **Connect** → **Drivers** (Node.js) and copy the connection string.
5. Replace `<username>` and `<password>` with your database user credentials and append a database name (e.g., `/jobtrack?retryWrites=true&w=majority`).

### 5. Configure Environment Variables

Create `server/.env` from `server/.env.example`:
```env
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_long_random_secret
JWT_EXPIRES_IN=1d
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Create `client/.env` from `client/.env.example`:
```env
VITE_API_URL=http://localhost:5000/api
```

> **Tip:** Generate a strong `JWT_SECRET` using Node:
> ```bash
> node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
> ```

> **Never commit `.env` files or secrets.** Both root and sub-project `.gitignore` files exclude `.env`, `.env.*` (except `.env.example`), `*.pem`, `*.key`, `node_modules/`, and `dist/`.

> **Production Note:** For cross-origin deployments (e.g., frontend on Vercel and backend on Render), set `NODE_ENV=production` and `CLIENT_URL` to your exact frontend HTTPS URL. Cookies automatically switch to `Secure` and `SameSite=None`, while CSRF protection stays enforced via `X-CSRF-Token` + `Origin` verification.

---

## Running the Application

Run the backend and frontend in two separate terminals:

**Terminal 1 — Backend**
```bash
cd server
npm run dev
```
The API starts at `http://localhost:5000`.

**Terminal 2 — Frontend**
```bash
cd client
npm run dev
```
The app opens at `http://localhost:5173`.

---

## API Endpoints

### Health
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/health` | Public | Server health check |

### Authentication
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/auth/csrf-token` | Public | Issues CSRF cookie & returns `csrfToken` |
| `POST` | `/api/auth/register` | Public (Rate limited, CSRF) | Register new user & set HTTP-only JWT cookie |
| `POST` | `/api/auth/login` | Public (Rate limited, CSRF) | Login user & set HTTP-only JWT cookie |
| `POST` | `/api/auth/logout` | Public (CSRF) | Clear HTTP-only JWT cookie |
| `GET` | `/api/auth/me` | Protected | Get currently authenticated user |

### Applications
> All application endpoints require a valid HTTP-only JWT cookie. Mutating requests also require a valid `X-CSRF-Token` header.

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/applications/stats` | Protected | Aggregated counts by status + 5 recent applications |
| `POST` | `/api/applications` | Protected (CSRF) | Create a new job application |
| `GET` | `/api/applications` | Protected | List user's applications (query: `search`, `status`, `jobType`, `sort`, `limit`) |
| `GET` | `/api/applications/:id` | Protected | Get single application (owner only) |
| `PUT` | `/api/applications/:id` | Protected (CSRF) | Update application fields or status (owner only) |
| `DELETE` | `/api/applications/:id` | Protected (CSRF) | Delete an application (owner only) |

---

## Database Structure

### `User`
| Field | Type | Constraints |
|---|---|---|
| `name` | String | Required, trimmed, 2–80 chars |
| `email` | String | Required, unique, lowercase, trimmed |
| `password` | String | Required, min 6 chars, hashed with `bcryptjs`, `select: false` |
| `createdAt` / `updatedAt` | Date | Auto-managed via `timestamps: true` |

### `Application`
| Field | Type | Constraints |
|---|---|---|
| `userId` | ObjectId (`User`) | Required, indexed |
| `company` | String | Required, trimmed, max 120 chars |
| `position` | String | Required, trimmed, max 120 chars |
| `location` | String | Required, trimmed, max 120 chars |
| `jobType` | String | Enum: `Internship`, `Full-time`, `Part-time` |
| `status` | String | Enum: `Applied`, `Interview`, `Selected`, `Rejected` |
| `appliedDate` | Date | Required |
| `jobLink` | String | Optional, validated `http://` or `https://` URL |
| `notes` | String | Optional, max 2000 chars |
| `createdAt` / `updatedAt` | Date | Auto-managed via `timestamps: true` |

**Indexes:**
- `{ userId: 1, status: 1, appliedDate: -1 }`
- `{ userId: 1, createdAt: -1 }`

---

## Authentication & CSRF Flow

1. On the first state-changing request (register, login, logout, create/update/delete), the Axios client automatically calls `GET /api/auth/csrf-token`.
2. The server sets the `jobtrack_csrf` cookie and returns `{ csrfToken }`, which Axios keeps in memory and sends as the `X-CSRF-Token` header.
3. On login/registration, the server validates input, hashes/verifies passwords using `bcryptjs`, and issues a signed JWT stored inside an **HTTP-only cookie** (`jobtrack_token`) so client-side JavaScript cannot read it.
4. `authMiddleware.protect` verifies the JWT on every protected endpoint, handles expired/invalid tokens with `401`, and attaches `req.user`.
5. `csrfMiddleware.verifyCsrf` checks both `Origin`/`Referer` against `CLIENT_URL` and the double-submit token using `crypto.timingSafeEqual` on every `POST`, `PUT`, `PATCH`, and `DELETE` request.
6. Every database query in `applicationController.js` scopes records by `userId: req.user._id`, preventing cross-user access.

---

## Security Features

- **Password Hashing:** `bcryptjs` (salt rounds: 10) via Mongoose pre-save hook; `password` uses `select: false` and is stripped in `toJSON()`.
- **HTTP-Only JWT Cookies:** Authentication tokens are stored in `HttpOnly` cookies (`jobtrack_token`) rather than `localStorage`, preventing JavaScript/XSS token theft.
- **CSRF Protection:** Double-submit cookie (`jobtrack_csrf`) matched against the `X-CSRF-Token` header via `crypto.timingSafeEqual`, plus `Origin`/`Referer` validation against `CLIENT_URL`.
- **Rate Limiting:** `express-rate-limit` limits `/api/auth/login` and `/api/auth/register` to 15 requests per 15 minutes per IP (and 300 req/15 min across `/api`).
- **Headers & CORS:** `helmet` security headers and strict credentialed CORS allowlist via `CLIENT_URL`.
- **Input Validation & Query Safety:** Backend validation on all fields, `http://`/`https://` URL enforcement, MongoDB `ObjectId` checks, and `escapeRegex` for search queries.
- **Strict Ownership Isolation:** Every query in `applicationController.js` scopes records by `userId: req.user._id`.

---

## Testing Instructions

### Automated Checks
```bash
# Backend syntax check
cd server
node --check server.js

# Frontend production build
cd ../client
npm run build
```

### Manual End-to-End Checklist (After Configuring MongoDB Atlas)
1. Register a new account and verify redirect to `/dashboard`.
2. Attempt registering with the same email and confirm duplicate rejection (`409`).
3. Log out, try visiting `/dashboard` directly, and confirm redirect to `/login`.
4. Log in with wrong credentials (`401`), then valid credentials (`200`).
5. Refresh the page and confirm session persistence via `GET /api/auth/me`.
6. Add, view details, edit, update status, and delete (with confirmation) applications.
7. Test combined `search` (company/position/location), `status`, `jobType`, and `sort`.
8. Confirm the 5 dashboard cards match real MongoDB counts after each change.
9. Register a second user and verify they cannot view, edit, or delete the first user's application ID (`404`).
10. Verify layout responsiveness on desktop, tablet, and mobile viewports.

---

## Deployment Instructions

### Backend (Render / Railway)
1. Deploy the `server/` directory as a Node.js web service.
2. Build command: `npm install`
3. Start command: `npm start`
4. Configure environment variables:
   - `NODE_ENV=production`
   - `PORT=5000` (or platform default)
   - `MONGO_URI=<your-mongodb-atlas-uri>`
   - `JWT_SECRET=<strong-random-hex-secret>`
   - `JWT_EXPIRES_IN=1d`
   - `CLIENT_URL=https://<your-frontend-domain>` (comma-separate multiple origins if needed)

### Frontend (Vercel / Netlify)
1. Deploy the `client/` directory as a Vite static site.
2. Build command: `npm run build`
3. Output directory: `dist`
4. Configure environment variable:
   - `VITE_API_URL=https://<your-backend-domain>/api`
5. Ensure SPA fallback rewrite routes all paths to `index.html`.

---

## Screenshots

> Replace these placeholders with actual screenshots after connecting MongoDB Atlas and running the app.

- **Login & Registration** — `docs/screenshots/auth.png` *(placeholder)*
- **Dashboard Overview** — `docs/screenshots/dashboard.png` *(placeholder)*
- **Applications Table & Filters** — `docs/screenshots/applications.png` *(placeholder)*
- **Add / Edit Application Modal** — `docs/screenshots/form-modal.png` *(placeholder)*
- **Mobile Responsive View** — `docs/screenshots/mobile.png` *(placeholder)*

---

## Known Limitations

- No pagination yet (suitable for typical personal application lists; easily extendable).
- No email reminders or resume file attachments.
- MongoDB Atlas requires an active cluster hostname and network IP allowlist entry in `server/.env`.

---

## Future Improvements

- Pagination for large application lists.
- Interview date reminders and email notifications.
- Resume/cover letter attachment uploads.
- CSV export for backup and reporting.
- Automated integration tests using `mongodb-memory-server` or a dedicated test database.
