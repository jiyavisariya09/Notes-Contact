# Notes & Contacts — MEAN Stack App

**Author:** Jiya Visariya ([@jiyavisariya09](https://github.com/jiyavisariya09))

A full-stack single-page web application where users register, manage a contact list, send private notes to contacts, and read them in a personal inbox — all secured with JWT authentication.

---

## Documentation

| File | Who it's for |
|------|-------------|
| `README.md` ← you are here | Quick start and API reference |
| [`SUMMARY.md`](./SUMMARY.md) | Plain-English overview — start here if you're new to the project |
| [`PROJECT_DOCS.md`](./PROJECT_DOCS.md) | Full technical deep-dive, architecture, design decisions, Viva Q&A |

---

## How it works in 60 seconds

1. You open the app → Angular SPA loads in the browser (port 4200)
2. You register or log in → Express server (port 3000) verifies your password and returns a **JWT token**
3. Your browser stores the token → every API call sends it in the `Authorization` header
4. The server validates the token on every protected request using **Passport-JWT**
5. Data (users, contacts, notes) is stored in **MongoDB** via Mongoose
6. On logout the token is cleared → protected pages redirect to login

---

## Quick Start

**Prerequisites:** Node.js, MongoDB running locally, Gmail App Password (for forgot-password emails)

```bash
# Terminal 1 — Backend
cd MEANAuth_App/express-server
npm install
# Add your Gmail credentials to express-server/.env:
#   MAIL_USER=you@gmail.com
#   MAIL_PASS=your16charapppassword
npm start

# Terminal 2 — Frontend
cd MEANAuth_App/angular-client
npm install
set NODE_OPTIONS=--openssl-legacy-provider   # Windows only (Node 17+)
npm start
```

Open http://localhost:4200

---

## Stack

| Layer | Technology |
|---|---|
| Frontend | Angular 9, TypeScript |
| Backend | Node.js, Express.js 4 |
| Database | MongoDB via Mongoose |
| Auth | JWT (passport-jwt) + bcryptjs |

---

## Features

- User registration with 2-step email verification (token sent via Gmail SMTP)
- Forgot password — real email delivery via Nodemailer + Gmail SMTP; styled HTML email with token; 1-hour expiry
- Edit profile — update name, email, and password
- Contacts — search users, add, set nickname, remove (full CRUD); paginated list (10/page); Public Profiles section shows users who made their profile public
- Notes — compose and send to contacts (up to 5000 characters); filter sent by date range, sort by recipient name / email / date, paginate; view full note in modal
- Inbox — receive notes, view full note in modal, unread count badge, mark as read; filter by date range, sort by sender name / email / date, paginate
- Profile — view and edit name, email, password; toggle public/private profile visibility
- Dashboard — live stats (unread, inbox total, sent total, contacts)
- Security — helmet headers, rate limiting on auth routes, NoSQL injection sanitization, body size limit, input validation on all mutation endpoints

---

## Project Structure

```
MEANAuth_App/
├── angular-client/       # Angular SPA (port 4200)
│   └── src/app/
│       ├── _services/    # HTTP services (auth, contacts, notes)
│       ├── _classes/     # TypeScript data models
│       └── [component]/  # One folder per page
├── express-server/       # Express REST API (port 3000)
│   ├── config/           # DB connection, Passport JWT setup
│   ├── models/           # Mongoose schemas
│   └── routes/           # API route handlers
└── docker-compose.yml    # Requires Docker Desktop
```

---

## API Endpoints

All protected routes require the header: `Authorization: <JWT token>`

### Users

| Method | Route | Auth | Description |
|---|---|---|---|
| POST | /users/register | No | Register new user |
| POST | /users/authenticate | No | Login, returns JWT |
| GET | /users/profile | JWT | Get own profile |
| PUT | /users/profile | JWT | Update name, email, and/or password |
| POST | /users/forgot-password | No | Request password reset token |
| GET | /users/public | JWT | Get all public profiles (excluding self) |

### Contacts

| Method | Route | Auth | Description |
|---|---|---|---|
| GET | /contacts | JWT | List contacts |
| GET | /contacts/search?q= | JWT | Search users by username or email |
| POST | /contacts | JWT | Add contact |
| PUT | /contacts/:id | JWT | Update nickname |
| DELETE | /contacts/:id | JWT | Remove contact |

### Notes

| Method | Route | Auth | Description |
|---|---|---|---|
| POST | /notes/send | JWT | Send a note |
| GET | /notes/inbox | JWT | Get received notes |
| GET | /notes/sent | JWT | Get sent notes |
| GET | /notes/unread-count | JWT | Get unread count |
| PUT | /notes/:id/read | JWT | Mark note as read |
| DELETE | /notes/:id | JWT | Delete a note |
