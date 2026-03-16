# Notes & Contacts — Complete Project Documentation

**Author:** Jiya Visariya
**GitHub:** [@jiyavisariya09](https://github.com/jiyavisariya09)
**Project:** Notes & Contacts — MEAN Stack Application

> **New to this project?** Read [`SUMMARY.md`](./SUMMARY.md) first — it explains everything in plain English in under 5 minutes. Come back here for the full technical detail.

---

## Quick Summary (TL;DR)

This is a MEAN stack web app. Users register, log in, add contacts, send private notes to those contacts, and read them in an inbox. Everything is secured with JWT — the server issues a signed token on login, the browser sends it on every request, and the server validates it before doing anything.

**Three moving parts:**
- **Angular** (browser, port 4200) — renders pages, handles routing, sends HTTP requests
- **Express on Node.js** (server, port 3000) — REST API, validates JWT, reads/writes MongoDB
- **MongoDB** (port 27017) — stores users, contacts, notes as JSON-like documents

**Request lifecycle in one line:**
Browser → HTTP + JWT → Express validates token → Mongoose queries MongoDB → JSON response → Angular updates the view

**Key files to know:**
- `express-server/index.js` — server entry point
- `express-server/routes/users.js` — auth + password reset
- `express-server/routes/notes.js` — send, inbox, sent, delete
- `express-server/routes/contacts.js` — CRUD + search
- `angular-client/src/app/_services/auth.service.ts` — login, logout, token storage
- `angular-client/src/app/app.routes.ts` — all page routes
- `angular-client/src/styles.css` — entire design system (CSS variables)

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Technology Stack — MEAN](#2-technology-stack--mean)
3. [System Architecture](#3-system-architecture)
4. [Directory Structure](#4-directory-structure)
5. [Backend — Express Server](#5-backend--express-server)
   - 5.1 [Entry Point](#51-entry-point-indexjs)
   - 5.2 [Database Configuration](#52-database-configuration)
   - 5.3 [Authentication — Passport JWT](#53-authentication--passport-jwt)
   - 5.4 [Models](#54-models)
   - 5.5 [Routes / API Endpoints](#55-routes--api-endpoints)
6. [Frontend — Angular Client](#6-frontend--angular-client)
   - 6.1 [App Module](#61-app-module)
   - 6.2 [Routing](#62-routing)
   - 6.3 [Services](#63-services)
   - 6.4 [Components](#64-components)
   - 6.5 [Classes / Models](#65-classes--models)
7. [Authentication Flow](#7-authentication-flow)
8. [Data Flow — Sending a Note](#8-data-flow--sending-a-note)
9. [Database Schema](#9-database-schema)
10. [Running the Project Locally](#10-running-the-project-locally)
11. [Environment & Configuration](#11-environment--configuration)
12. [API Reference](#12-api-reference)
13. [Frontend Pages & Features](#13-frontend-pages--features)
14. [Key Design Decisions](#14-key-design-decisions)
15. [Security Measures](#14a-security-measures)
16. [Known Limitations](#15-known-limitations)
17. [Possible Improvements](#16-possible-improvements)
18. [Viva Q&A — Expected Questions](#17-viva-qa--expected-questions)

---

## 1. Project Overview

Notes & Contacts is a MEAN stack single-page web application built by Jiya Visariya that allows registered users to:

- Create an account and log in securely using JWT
- Manage a personal contact list (add users by username/email, edit, remove)
- Compose and send private notes (up to 5000 characters) to contacts
- Receive notes in a personal inbox with unread count tracking
- View a dashboard with live statistics

The project was originally a basic auth app and was extended into a full note-sharing and contacts management platform.

---

## 2. Technology Stack — MEAN

MEAN stands for **MongoDB, Express.js, Angular, Node.js**. All four layers use JavaScript/TypeScript, making it a unified language stack.

| Letter | Technology | Role |
|--------|-----------|------|
| M | MongoDB | NoSQL document database |
| E | Express.js | Backend web framework for Node.js |
| A | Angular | Frontend SPA framework (TypeScript) |
| N | Node.js | JavaScript runtime for the server |

**Additional libraries:**

| Package | Purpose |
|---------|---------|
| Mongoose | ODM (Object Document Mapper) for MongoDB |
| passport + passport-jwt | JWT-based authentication middleware |
| jsonwebtoken | Signing and verifying JWT tokens |
| bcryptjs | Password hashing |
| cors | Cross-Origin Resource Sharing headers |
| body-parser | Parse incoming JSON request bodies |
| @auth0/angular-jwt | JWT helper for Angular (token expiry check) |
| Bootstrap 5 | CSS framework for responsive layout |
| helmet | Sets secure HTTP response headers (XSS protection, content-type sniffing, hide X-Powered-By, etc.) |
| express-rate-limit | Rate limits auth endpoints to prevent brute-force attacks |
| express-mongo-sanitize | Strips `$` and `.` from request inputs to block NoSQL injection |
| nodemailer | Sends password reset emails via Gmail SMTP |
| dotenv | Loads environment variables from `.env` file |

---

## 3. System Architecture

```
Browser (Angular SPA — port 4200)
        |
        | HTTP requests (JSON)
        | Authorization: <JWT token>
        v
Express REST API (Node.js — port 3000)
        |
        | Mongoose ODM
        v
MongoDB (port 27017)
```

- The Angular frontend runs as a development server on port 4200
- All API calls go to the Express backend on port 3000
- Express validates the JWT on protected routes using Passport middleware
- MongoDB stores users, contacts, and notes as documents

In production, Angular is built into static files and served directly by Express from the `public/` folder — both frontend and backend run on port 3000.

---

## 4. Directory Structure

```
MEANAuth_App/
│
├── angular-client/                  # Angular frontend
│   ├── src/
│   │   ├── app/
│   │   │   ├── _classes/            # TypeScript data models
│   │   │   │   ├── user.ts
│   │   │   │   ├── login-data.ts
│   │   │   │   ├── contact.ts
│   │   │   │   └── note.ts
│   │   │   ├── _services/           # Angular services (HTTP calls)
│   │   │   │   ├── auth.service.ts
│   │   │   │   ├── auth-guard.service.ts
│   │   │   │   ├── user.service.ts
│   │   │   │   ├── contact.service.ts
│   │   │   │   ├── note.service.ts
│   │   │   │   └── flash-message.service.ts
│   │   │   ├── dashboard/           # Dashboard component
│   │   │   ├── contacts/            # Contacts CRUD component
│   │   │   ├── notes/               # Compose + sent notes component
│   │   │   ├── inbox/               # Inbox component
│   │   │   ├── login/               # Login component
│   │   │   ├── register/            # Register component
│   │   │   ├── profile/             # Profile component
│   │   │   ├── navbar/              # Navigation bar
│   │   │   ├── footer/              # Footer
│   │   │   ├── home/                # Landing page
│   │   │   ├── app.module.ts        # Root module
│   │   │   ├── app-routing.module.ts# Route definitions
│   │   │   ├── app.component.ts     # Root component
│   │   │   └── app.component.html
│   │   ├── styles.css               # Global design system
│   │   ├── index.html
│   │   └── main.ts
│   ├── angular.json                 # Angular CLI config
│   ├── tsconfig.json                # TypeScript config
│   └── package.json
│
├── express-server/                  # Node.js backend
│   ├── config/
│   │   ├── database.js              # MongoDB connection string + JWT secret
│   │   └── passport.js              # JWT strategy configuration
│   ├── models/
│   │   ├── user.js                  # User Mongoose model
│   │   ├── contact.js               # Contact Mongoose model
│   │   └── note.js                  # Note Mongoose model
│   ├── routes/
│   │   ├── users.js                 # /users routes (register, login, profile)
│   │   ├── contacts.js              # /contacts routes (CRUD + search)
│   │   └── notes.js                 # /notes routes (send, inbox, sent, delete)
│   ├── public/                      # Angular production build output
│   ├── index.js                     # Express app entry point
│   └── package.json
│
└── docker-compose.yml               # Docker multi-container config
```

---

## 5. Backend — Express Server

### 5.1 Entry Point (index.js)

`index.js` is the main file that bootstraps the Express application:

1. Connects to MongoDB using Mongoose
2. Applies security middleware in order:
   - `cors({ origin: [...] })` — restricts cross-origin requests to the Angular client origins only (must come before `helmet` so preflight OPTIONS requests are not blocked)
   - `helmet()` — sets 15+ secure HTTP headers automatically
   - `bodyParser.json({ limit: '10kb' })` — caps request body size to prevent payload attacks
   - `mongoSanitize()` — strips `$` and `.` from all inputs to block NoSQL injection
3. Applies rate limiters:
   - `/users/authenticate` and `/users/register` — max 20 requests per IP per 15 minutes
   - `/users/forgot-password` — separate looser limiter, max 10 requests per IP per hour
4. Initialises Passport JWT middleware
5. Registers route handlers for `/users`, `/contacts`, `/notes`
6. Serves the Angular build from `public/` for production
7. Starts listening on port 3000

### 5.2 Database Configuration

`config/database.js` exports:
- `database` — MongoDB connection string. Reads from `MONGO_URL` environment variable, falls back to `mongodb://localhost:27017/meanauth`
- `secret` — JWT signing secret (should be moved to env var in production)

`config/mailer.js` — Nodemailer transporter factory. Reads `MAIL_USER` and `MAIL_PASS` from environment variables at send-time (lazy creation) so `.env` is always loaded first. Exports a `sendMail(options)` function used by the forgot-password route.

### 5.3 Authentication — Passport JWT

`config/passport.js` configures the `passport-jwt` strategy:

- Extracts the JWT from the `Authorization` request header
- Verifies the token using the secret from `config/database.js`
- Decodes the payload to get `_id`, then fetches the user from MongoDB
- If found, attaches the user object to `req.user`

Any route that calls `passport.authenticate('jwt', { session: false })` is protected. If the token is missing or invalid, Express returns a 401 automatically.

### 5.4 Models

**User** (`models/user.js`)

| Field | Type | Required |
|-------|------|----------|
| name | String | No | |
| email | String | Yes | |
| username | String | Yes (unique) | |
| password | String | Yes (bcrypt hashed) | |
| isPublic | Boolean | No | Default false |
| isVerified | Boolean | No | Default false — set true after email verification |
| verifyToken | String | No | Cleared after verification |
| verifyTokenExpires | Date | No | 1 hour from registration |

Static methods: `getUserById`, `getUserByUsername`, `getUserByEmail`, `addUser` (checks duplicates, hashes password), `comparePassword`

**Contact** (`models/contact.js`)

| Field | Type | Notes |
|-------|------|-------|
| owner | ObjectId → User | The user who added this contact |
| contactUser | ObjectId → User | The user being added |
| nickname | String | Optional label |
| addedAt | Date | Auto set |

**Note** (`models/note.js`)

| Field | Type | Notes |
|-------|------|-------|
| sender | ObjectId → User | Who sent it |
| recipient | ObjectId → User | Who receives it |
| title | String | Max 100 chars |
| body | String | Max 5000 chars |
| read | Boolean | Default false |
| sentAt | Date | Auto set |

### 5.5 Routes / API Endpoints

**`/users`** (users.js)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | /users/register | No | Create account (unverified), send verification email |
| POST | /users/verify-email | No | Verify email token, marks account active, returns JWT |
| POST | /users/authenticate | No | Login (blocked if unverified), returns JWT + user object |
| GET | /users/profile | JWT | Returns logged-in user data including `isPublic` |
| PUT | /users/profile | JWT | Update name, email, password, and/or `isPublic` |
| POST | /users/forgot-password | No | Generate reset token and send styled HTML email to registered address |
| POST | /users/reset-password | No | Reset password using the token |
| GET | /users/public | JWT | Get all users with `isPublic: true` (excluding self) |

**`/contacts`** (contacts.js)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | /contacts | JWT | Get contacts for current user — supports `page` query param (10 per page) |
| GET | /contacts/search?q= | JWT | Search users by username or email |
| POST | /contacts | JWT | Add a contact by userId |
| PUT | /contacts/:id | JWT | Update contact nickname |
| DELETE | /contacts/:id | JWT | Remove a contact |

**`/notes`** (notes.js)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | /notes/send | JWT | Send a note to a recipient |
| GET | /notes/inbox | JWT | Get received notes — supports `from`, `to`, `sortField`, `sortDir`, `page` query params |
| GET | /notes/sent | JWT | Get sent notes — supports `from`, `to`, `sortField`, `sortDir`, `page` query params |
| GET | /notes/unread-count | JWT | Count of unread inbox notes |
| PUT | /notes/:id/read | JWT | Mark a note as read |
| DELETE | /notes/:id | JWT | Delete a note (sender or recipient) |

---

## 6. Frontend — Angular Client

Angular is a component-based TypeScript framework. The app is a Single Page Application — the browser loads once and Angular handles navigation without full page reloads.

### 6.1 App Module

`app.module.ts` is the root NgModule. It declares all components and imports:
- `BrowserModule` — required for browser apps
- `FormsModule` — enables `[(ngModel)]` two-way data binding
- `HttpClientModule` — enables `HttpClient` for API calls
- `AppRoutingModule` — registers the router

### 6.2 Routing

`app-routing.module.ts` defines URL-to-component mappings:

| Path | Component | Guard |
|------|-----------|-------|
| / | HomeComponent | None |
| /login | LoginComponent | None |
| /register | RegisterComponent | None |
| /dashboard | DashboardComponent | AuthGuard |
| /contacts | ContactsComponent | AuthGuard |
| /notes | NotesComponent | AuthGuard |
| /inbox | InboxComponent | AuthGuard |
| /profile | ProfileComponent | AuthGuard |

`AuthGuardService` implements `CanActivate`. It checks `authService.loggedIn()` — if the JWT is expired or missing, it redirects to `/login`.

### 6.3 Services

Services are injectable classes that handle HTTP communication and shared state.

**AuthService** (`auth.service.ts`)
- `authenticateUser(loginData)` — POST to `/users/authenticate`
- `storeUserData(token, user)` — saves JWT and user to `localStorage`
- `loadToken()` — reads JWT from `localStorage` into `this.authToken`
- `loggedIn()` — uses `JwtHelperService` to check if the stored token is expired
- `logout()` — clears `localStorage`

**UserService** (`user.service.ts`)
- `registerUser(user)` — POST to `/users/register`
- `getProfile()` — GET `/users/profile` with JWT header

**ContactService** (`contact.service.ts`)
- `getContacts()`, `searchUsers(q)`, `addContact()`, `updateContact()`, `deleteContact()`
- All requests include the JWT in the `Authorization` header

**NoteService** (`note.service.ts`)
- `sendNote()`, `getInbox()`, `getSent()`, `getUnreadCount()`, `markRead()`, `deleteNote()`

**FlashMessageService** (`flash-message.service.ts`)
- Replaces the removed `angular2-flash-messages` package
- Uses an RxJS `Subject` to emit messages
- `AppComponent` subscribes and displays the alert
- Auto-clears after a configurable timeout

### 6.4 Components

**AppComponent** — Root shell. Subscribes to `FlashMessageService` and renders flash alerts above `<router-outlet>`.

**NavbarComponent** — Sticky top navigation. Calls `getUnreadCount()` on init and shows a badge on the Inbox link. Handles logout.

**HomeComponent** — Public landing page with Register/Sign in buttons.

**LoginComponent** — Form with username + password. On success, calls `authService.storeUserData()` and navigates to `/dashboard`.

**RegisterComponent** — Two-step registration. Step 1: form with name, username, email, password — on submit calls `POST /users/register` which creates the account and sends a verification email. Step 2: token input — on submit calls `POST /users/verify-email` which verifies the token, marks the account active, returns a JWT, and navigates directly to `/dashboard`.

**DashboardComponent** — Loads unread count, inbox count, sent count, contact count in parallel. Shows a stats grid and the 5 most recent inbox notes.

**ContactsComponent**
- Loads all contacts on init
- Debounced search input (300ms) calls `/contacts/search`
- Click on a search result adds the contact
- Inline edit mode for nickname
- Confirm-before-delete

**NotesComponent**
- Tab 1 (Compose): dropdown of contacts, subject, textarea with live character counter (max 5000)
- Tab 2 (Sent): filter bar (date from/to) with Apply Filter and Clear Filter buttons; sort buttons (Date ↑↓, Recipient ↑↓, Email ↑↓) — all filtering and sorting is done server-side via query params on `GET /notes/sent`; clicking View opens a full modal with title, recipient, date, and body

**InboxComponent**
- Filter bar (date from/to) with Apply Filter and Clear Filter buttons; sort buttons (Date ↑↓, Sender ↑↓, Email ↑↓) — all filtering and sorting is done server-side via query params on `GET /notes/inbox`
- Clicking View opens a full modal showing title, sender name/email, date, and full body
- Unread notes show a green dot; opening a note marks it as read via API
- Delete removes from list and closes modal if open

**ProfileComponent** — Displays name, username, email fetched from `/users/profile`. An Edit Profile button switches to inline edit mode where name and email can be updated. An optional Change Password section requires the current password before setting a new one. Saving calls `PUT /users/profile` and updates the view on success.

### 6.5 Classes / Models

TypeScript classes that mirror the backend data shapes:

- `User` — name, username, email, password
- `LoginData` — username, password
- `Contact` — _id, contactUser (nested user object), nickname, addedAt
- `Note` — _id, sender, recipient, title, body, read, sentAt

---

## 7. Authentication Flow

```
1. User fills in registration form (name, username, email, password)
        ↓
2. POST /users/register → validates inputs, checks duplicates
        ↓
3. Account created with isVerified: false, verifyToken stored
        ↓
4. Styled HTML verification email sent via Nodemailer
        ↓
5. User pastes token → POST /users/verify-email
        ↓
6. Token matched → isVerified: true, token cleared
        ↓
7. JWT issued → stored in localStorage → navigate to /dashboard
```

## 7b. Login Flow

```
1. User submits login form
        ↓
2. Angular LoginComponent calls AuthService.authenticateUser()
        ↓
3. POST /users/authenticate → Express checks username exists
        ↓
4. bcryptjs.compare(plainPassword, hashedPassword)
        ↓
5. If match → jwt.sign(userObject, secret, { expiresIn: 604800 })
        ↓
6. Token returned to Angular → stored in localStorage as 'id_token'
        ↓
7. Every subsequent API call includes header: Authorization: <token>
        ↓
8. Passport extracts token → verifies signature → attaches req.user
        ↓
9. Route handler runs with req.user available
```

Token expiry: 604800 seconds = 7 days

On logout: `localStorage.clear()` removes the token. `loggedIn()` returns false, AuthGuard blocks protected routes.

---

## 8. Data Flow — Sending a Note

```
1. User opens /notes → Compose tab
2. ContactService.getContacts() populates the recipient dropdown
3. User selects recipient, types title and body (char counter updates live)
4. Click "Send Note" → NotesComponent.sendNote()
5. NoteService.sendNote(recipientId, title, body)
6. POST /notes/send with JWT header
7. Express: passport validates JWT → gets req.user (sender)
8. New Note document saved to MongoDB
9. Angular: success flash message, switches to Sent tab
10. Recipient logs in → GET /notes/inbox returns the note
11. GET /notes/unread-count returns count > 0 → badge shows in navbar
```

---

## 9. Database Schema

MongoDB stores data as BSON documents in three collections:

**users**
```json
{
  "_id": "ObjectId",
  "name": "John Doe",
  "email": "john@example.com",
  "username": "johndoe",
  "password": "$2a$10$..."
}
```

**contacts**
```json
{
  "_id": "ObjectId",
  "owner": "ObjectId (ref: users)",
  "contactUser": "ObjectId (ref: users)",
  "nickname": "Work John",
  "addedAt": "ISODate"
}
```

**notes**
```json
{
  "_id": "ObjectId",
  "sender": "ObjectId (ref: users)",
  "recipient": "ObjectId (ref: users)",
  "title": "Meeting notes",
  "body": "Here are the key points...",
  "read": false,
  "sentAt": "ISODate"
}
```

Mongoose `.populate()` is used to replace ObjectId references with the actual user documents when fetching contacts and notes.

---

## 10. Running the Project Locally

**Requirements:**
- Node.js (v14–v22)
- MongoDB installed and running as a service
- npm

**Step 1 — Start MongoDB (Windows)**
```cmd
net start MongoDB
```

**Step 2 — Start the backend**
```cmd
cd MEANAuth_App/express-server
npm install
npm start
```
Server starts at http://localhost:3000

**Step 3 — Start the frontend**
```cmd
cd MEANAuth_App/angular-client
npm install
set NODE_OPTIONS=--openssl-legacy-provider
npm start
```
App available at http://localhost:4200

**Step 4 — Docker alternative (runs all three services)**
```cmd
cd MEANAuth_App
docker-compose up --build
```

---

## 11. Environment & Configuration

**Backend** (`express-server/config/database.js` + `express-server/.env`)

| Variable | Default | Description |
|----------|---------|-------------|
| MONGO_URL | mongodb://localhost:27017/meanauth | MongoDB connection string |
| secret | mysecret | JWT signing secret |
| MAIL_USER | — | Gmail address used to send reset emails |
| MAIL_PASS | — | Gmail App Password (16 chars, no spaces) — **not** your regular Gmail password |

To get a Gmail App Password: Google Account → Security → 2-Step Verification → App passwords → generate for Mail.

In production, `secret` should also be moved to `.env`.

**Frontend** (`angular-client/src/app/_services/`)

All services hardcode `http://localhost:3000` as the API base URL. For production, this should be moved to `src/environments/environment.prod.ts` and referenced via `environment.apiUrl`.

**Node.js v17+ compatibility**

Angular 9 uses webpack 4 which uses a legacy OpenSSL hash function removed in Node.js 17. The fix:
```cmd
set NODE_OPTIONS=--openssl-legacy-provider
```
This is set inside `package.json` start script so it applies automatically.

---

## 12. API Reference

All protected routes require the header:
```
Authorization: <JWT token>
```

**Register**
```
POST /users/register
Body: { name, username, email, password }
Response: { success: true, msg: "Account created. Check your email for the verification token." }
```

**Verify Email**
```
POST /users/verify-email
Body: { username, token }
Response: { success: true, token: "<jwt>", user: { id, name, username, email } }
// Returns JWT — frontend stores it and navigates to /dashboard
```

**Login**
```
POST /users/authenticate
Body: { username, password }
Response: { succes: true, token: "...", user: { id, name, username, email } }
```

**Get Profile**
```
GET /users/profile
Response: { user: { _id, name, username, email } }
```

**Update Profile**
```
PUT /users/profile  (JWT required)
Body: { name, email, currentPassword?, newPassword? }
Response: { success: true, msg: "Profile updated.", user: { id, name, username, email } }
```

**Forgot Password**
```
POST /users/forgot-password
Body: { email }
Response: { success: true, msg: "If that email is registered, a reset token has been sent." }
// Token is NOT returned in the response — it is emailed to the registered address
```

**Reset Password**
```
POST /users/reset-password
Body: { token, password }
Response: { success: true, msg: "Password reset successfully." }
```

**Get Contacts**
```
GET /contacts?page=1
Query params (optional):
  page  — page number (default: 1, 10 per page)
Response: { success: true, contacts: [...], total, page, pages }
```

**Search Users**
```
GET /contacts/search?q=john
Response: { success: true, users: [{ _id, name, username, email }] }
```

**Add Contact**
```
POST /contacts
Body: { contactUserId, nickname }
Response: { success: true, contact: {...} }
```

**Update Contact**
```
PUT /contacts/:id
Body: { nickname }
Response: { success: true, contact: {...} }
```

**Delete Contact**
```
DELETE /contacts/:id
Response: { success: true, msg: "Contact removed." }
```

**Send Note**
```
POST /notes/send
Body: { recipientId, title, body }
Response: { success: true, msg: "Note sent." }
```

**Get Inbox**
```
GET /notes/inbox
Query params (all optional):
  from        — start date (YYYY-MM-DD)
  to          — end date (YYYY-MM-DD, inclusive to end of day)
  sortField   — date | name | email  (default: date)
  sortDir     — asc | desc           (default: desc)
  page        — page number          (default: 1, 10 per page)
Response: { success: true, notes: [...], total, page, pages }
```

**Get Sent**
```
GET /notes/sent
Query params (all optional):
  from        — start date (YYYY-MM-DD)
  to          — end date (YYYY-MM-DD, inclusive to end of day)
  sortField   — date | name | email  (default: date)
  sortDir     — asc | desc           (default: desc)
  page        — page number          (default: 1, 10 per page)
Response: { success: true, notes: [...], total, page, pages }
```

**Get Public Profiles**
```
GET /users/public  (JWT required)
Response: { success: true, users: [{ _id, name, username, email }] }
```

**Get Unread Count**
```
GET /notes/unread-count
Response: { success: true, count: 3 }
```

**Mark as Read**
```
PUT /notes/:id/read
Response: { success: true }
```

**Delete Note**
```
DELETE /notes/:id
Response: { success: true, msg: "Note deleted." }
```

---

## 13. Frontend Pages & Features

| Page | Route | Description |
|------|-------|-------------|
| Home | / | Public landing page |
| Register | /register | Step 1: fill in details → Step 2: paste email verification token → auto-login to dashboard |
| Login | /login | Sign in form with forgot password link |
| Forgot Password | /forgot-password | Enter email → receive token by email → paste token → set new password |
| Dashboard | /dashboard | Stats grid + recent inbox |
| Contacts | /contacts | Search users, add/edit/remove contacts; paginated (10/page); Public Profiles section shows all users with public profiles |
| Notes | /notes | Compose note; view sent notes with filter/sort, pagination, and modal detail |
| Inbox | /inbox | Read received notes with filter/sort, pagination, and modal detail; unread badge |
| Profile | /profile | View account details; edit name, email, password, and public/private visibility inline |

**Design system** (`styles.css`):
- CSS custom properties (variables) for consistent colors
- Soft off-white background (`#f7f7f5`), white cards
- Accent color: muted green (`#4a7c59`)
- No gradients, no emojis, no icon libraries
- Inter font from Google Fonts
- Responsive grid for dashboard stats

---

## 14. Key Design Decisions

**Why MEAN stack?**
All layers use JavaScript/TypeScript. One language across the full stack reduces context switching and allows sharing of data shape knowledge between frontend and backend.

**Why JWT over sessions?**
JWT is stateless — the server does not store session data. The token is self-contained and verified on every request using a secret key. This scales better and works well for SPAs.

**Why MongoDB over SQL?**
Notes and contacts have flexible, document-like structures. MongoDB's schema-less nature (managed via Mongoose schemas) makes it easy to evolve the data model. No joins are needed — Mongoose populate handles references.

**Why replace angular2-flash-messages?**
The package was abandoned and incompatible with Angular 9+. A lightweight custom `FlashMessageService` using RxJS `Subject` achieves the same result with zero dependencies.

**Why a custom design system instead of Bootstrap components?**
Bootstrap's component classes (cards, navbars, etc.) add significant CSS weight and opinionated styling. A small custom CSS file with CSS variables gives full control over the visual language and results in a cleaner, more consistent UI.

**Why debounce the contact search?**
Without debouncing, every keystroke fires an HTTP request. A 300ms debounce waits for the user to pause typing before sending the request, reducing unnecessary API calls.

---

## 14a. Security Measures

### HTTP Headers — Helmet
`helmet` is applied as the first middleware. It sets over 15 security-related HTTP response headers automatically, including:
- `X-Content-Type-Options: nosniff` — prevents MIME-type sniffing
- `X-Frame-Options: SAMEORIGIN` — blocks clickjacking via iframes
- `X-XSS-Protection` — enables browser XSS filter
- Removes `X-Powered-By: Express` to avoid fingerprinting

### Rate Limiting
`express-rate-limit` is applied to three endpoints:
- `POST /users/authenticate`
- `POST /users/register`
- `POST /users/forgot-password`

Each IP is limited to **20 requests per 15 minutes**. Exceeding this returns a 429 with `{ success: false, msg: 'Too many requests...' }`. This prevents brute-force password attacks and registration spam.

### NoSQL Injection Prevention
`express-mongo-sanitize` strips any keys containing `$` or `.` from `req.body`, `req.query`, and `req.params` before they reach route handlers. This blocks attacks like `{ "username": { "$gt": "" } }` which would match all users in a MongoDB query.

### Body Size Limit
`bodyParser.json({ limit: '10kb' })` rejects any request body larger than 10 kilobytes. This prevents large payload denial-of-service attacks.

### CORS Restriction
Instead of `cors()` (wildcard), the server uses `cors({ origin: ['http://localhost:4200', 'http://localhost:3000'] })`. Only requests from the Angular client origins are allowed by the browser.

### Input Validation
All mutation routes validate inputs before touching the database:
- `register` — username min 3 chars, valid email format, password min 8 chars, duplicate email and username checked before insert
- `authenticate` — both fields required
- `update-profile` — email format check, new password min 8 chars, current password required for password change
- `reset-password` — token must be a string, password min 8 chars
- `send note` — title max 100 chars, body max 5000 chars, recipient required
- `forgot-password` — always returns the same success response regardless of whether the email exists (prevents email enumeration)
- `contact search` — query capped at 50 chars to prevent regex DoS

### Password Security
Passwords are hashed with `bcryptjs` using a salt factor of 10. Plain-text passwords are never stored or logged. The `comparePassword` method uses `bcrypt.compare` which is timing-safe.

---

## 15. Known Limitations

- JWT secret is hardcoded in `config/database.js` — should be an environment variable
- API base URL is hardcoded in services — should use Angular environment files
- Verification and reset tokens are stored in-memory — lost on server restart, does not scale across multiple processes
- Filter and sort state resets on navigation (not persisted)
- Sorting by name/email happens in application memory after the DB fetch — acceptable at small scale, would need aggregation pipeline for large datasets
- No real-time updates — inbox count only refreshes on page load
- Rate limiter state is in-memory — resets on server restart, does not work across multiple server instances

---

## 16. Possible Improvements

- Move JWT secret and DB URL to `.env` file using `dotenv`
- Add Angular environment files for API URL switching
- Persist verification and reset tokens in MongoDB with a TTL index (currently in-memory)
- Use Redis for distributed rate limiting
- Real-time inbox updates using Socket.io or Server-Sent Events
- Pagination for inbox and sent notes — done
- Email verification on registration — done
- Note drafts (save before sending)
- Reply to a note
- Unit tests for services and components

---

## 17. Viva Q&A — Expected Questions

**Q: What is the MEAN stack?**
MEAN stands for MongoDB, Express.js, Angular, and Node.js. It is a full-stack JavaScript framework where MongoDB is the database, Express is the backend web framework running on Node.js, and Angular is the frontend SPA framework. All layers use JavaScript or TypeScript.

**Q: What is a SPA (Single Page Application)?**
A SPA loads a single HTML page and dynamically updates the content using JavaScript without full page reloads. Angular handles routing on the client side — when you navigate to `/inbox`, Angular swaps the component without requesting a new HTML page from the server.

**Q: How does JWT authentication work in this project?**
When a user logs in, the Express server verifies their password using bcrypt, then signs a JSON Web Token containing the user's data using a secret key. This token is returned to Angular and stored in `localStorage`. On every subsequent API request, Angular sends the token in the `Authorization` header. Passport-JWT middleware on the server extracts and verifies the token, and if valid, attaches the user to `req.user`.

**Q: What is Mongoose and why use it?**
Mongoose is an ODM (Object Document Mapper) for MongoDB. It lets you define schemas for your documents, adds validation, and provides helper methods. Without Mongoose you would write raw MongoDB driver queries. Mongoose makes the code cleaner and adds structure to a schema-less database.

**Q: What is the difference between `populate()` and a SQL JOIN?**
In SQL, a JOIN combines rows from two tables in a single query. In MongoDB, documents store references (ObjectIds) to other documents. Mongoose's `populate()` performs a second query to replace those ObjectIds with the actual documents. It is not a true join at the database level but achieves the same result in application code.

**Q: Why is bcrypt used for passwords?**
bcrypt is a password hashing function designed to be slow. It applies a salt (random data) before hashing, which prevents rainbow table attacks. The `genSalt(10)` call sets the cost factor — higher means slower and more secure. Plain passwords are never stored in the database.

**Q: What is CORS and why is it needed?**
CORS (Cross-Origin Resource Sharing) is a browser security policy that blocks HTTP requests from one origin (e.g., `localhost:4200`) to a different origin (e.g., `localhost:3000`). The `cors` middleware on Express adds the necessary response headers to allow the Angular frontend to communicate with the backend during development.

**Q: What is Angular's AuthGuard?**
`AuthGuardService` implements the `CanActivate` interface. It is attached to protected routes in the router config. Before Angular renders a protected component, it calls `canActivate()`. If the user's JWT is expired or missing, the guard redirects to `/login` instead of loading the component.

**Q: What is two-way data binding in Angular?**
Two-way binding with `[(ngModel)]` keeps a component's TypeScript property and an HTML input element in sync. When the user types in the input, the property updates. When the property changes in code, the input updates. It is a combination of property binding `[ngModel]` (TS → HTML) and event binding `(ngModelChange)` (HTML → TS).

**Q: What is an Angular service and why use dependency injection?**
A service is a class decorated with `@Injectable` that contains reusable logic (like HTTP calls). Angular's dependency injection system creates a single instance of each service and injects it into any component that declares it in the constructor. This avoids creating multiple instances and keeps components focused on the view.

**Q: What is the difference between `Observable` and `Promise`?**
Both handle asynchronous operations. A Promise resolves once and is done. An Observable (from RxJS) is a stream that can emit multiple values over time and can be cancelled. Angular's `HttpClient` returns Observables. You call `.subscribe()` to receive the response. Observables also support operators like `map`, `filter`, and `debounceTime`.

**Q: How does the unread count badge work?**
When `NavbarComponent` initialises, it calls `NoteService.getUnreadCount()` which hits `GET /notes/unread-count`. The backend runs `Note.countDocuments({ recipient: req.user._id, read: false })` and returns the number. Angular binds this count to the badge in the template. When a note is opened in `InboxComponent`, `markRead()` is called which sets `read: true` in MongoDB.

**Q: What is the purpose of `body-parser`?**
`body-parser` is Express middleware that parses the raw JSON body of incoming HTTP requests and makes it available as `req.body`. Without it, `req.body` would be `undefined` when the client sends JSON data.

**Q: How is the project structured for production vs development?**
In development, Angular runs its own dev server on port 4200 and proxies API calls to Express on port 3000. In production, `ng build --configuration production` compiles Angular into static files in `express-server/public/`. Express then serves these files directly, so everything runs on port 3000. The `app.get('*')` catch-all route in `index.js` serves `index.html` for all non-API routes, allowing Angular's client-side router to work.

**Q: What does `docker-compose.yml` do?**
It defines three services: `angular` (builds and serves the Angular dev server), `express` (builds and runs the Node.js backend), and `database` (runs the official MongoDB image). Docker Compose starts all three containers together with `docker-compose up --build`. The `links` and `depends_on` directives ensure the backend waits for MongoDB and can reach it by hostname.

**Q: What is debouncing and where is it used?**
Debouncing delays the execution of a function until a specified time has passed since the last call. In `ContactsComponent`, the search input uses a 300ms debounce via `setTimeout`. This means the API search request only fires 300ms after the user stops typing, preventing a request on every single keystroke.

**Q: What security measures are implemented in this project?**
Seven layers of security are applied: (1) `cors()` is placed before `helmet()` so preflight OPTIONS requests are not blocked, and only the Angular client origin is allowed; (2) `helmet` sets secure HTTP headers to prevent XSS, clickjacking, and MIME sniffing; (3) `bodyParser` caps request body size at 10kb to prevent payload attacks; (4) `express-mongo-sanitize` strips `$` and `.` from all inputs to block NoSQL injection; (5) `express-rate-limit` limits auth endpoints to 20 requests per IP per 15 minutes and forgot-password to 10 per hour; (6) all mutation routes validate inputs before touching the database — password minimum is 8 characters, duplicate email and username are checked on register; (7) the forgot-password endpoint always returns the same response regardless of whether the email exists, preventing email enumeration attacks.

**Q: What is NoSQL injection and how is it prevented here?**
NoSQL injection is an attack where a malicious client sends a MongoDB query operator (like `{ "$gt": "" }`) as a field value, causing the database to match unintended documents. For example, sending `{ "username": { "$gt": "" } }` to the login endpoint would match every user. `express-mongo-sanitize` prevents this by stripping any key that starts with `$` or contains `.` from request inputs before they reach the route handlers.

**Q: What is helmet and what does it do?**
`helmet` is an Express middleware that sets security-related HTTP response headers. It protects against common web vulnerabilities: `X-Content-Type-Options: nosniff` stops browsers from guessing MIME types, `X-Frame-Options: SAMEORIGIN` prevents the app from being embedded in iframes (clickjacking), and it removes the `X-Powered-By: Express` header so attackers cannot fingerprint the server technology.

**Q: What is rate limiting and why is it applied only to auth routes?**
Rate limiting restricts how many requests a single IP address can make in a time window. It is applied to `/authenticate`, `/register`, and `/forgot-password` because these are the endpoints most vulnerable to brute-force attacks — an attacker could try thousands of password combinations or create spam accounts. Other routes are already protected by JWT, so a valid token is required before any damage can be done.
