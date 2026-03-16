# Notes & Contacts — Project Summary

**Author:** Jiya Visariya ([@jiyavisariya09](https://github.com/jiyavisariya09))

---

## What is this project?

Notes & Contacts is a full-stack web application where registered users can:

- Create an account and sign in securely
- Build a personal contact list by searching for other users
- Send private notes (like short emails) to their contacts
- Read received notes in a personal inbox
- Reset their password if they forget it
- See a live dashboard showing their activity stats

It is built on the **MEAN stack** — MongoDB, Express.js, Angular, Node.js — meaning the entire application, from database to browser, is written in JavaScript or TypeScript.

---

## How does it work? (The big picture)

```
You open the app in a browser (Angular — port 4200)
        |
        | You click something → Angular sends an HTTP request
        |
        v
Express server (Node.js — port 3000) receives the request
        |
        | It checks your identity using a JWT token
        | It reads/writes data using Mongoose
        |
        v
MongoDB database (port 27017) stores users, contacts, notes
```

When you log in, the server gives you a **JWT token** (a signed string). Your browser saves it. Every time you do something — view contacts, send a note — your browser sends that token along so the server knows who you are. The token expires after 7 days.

---

## Pages at a glance

| Page | What you can do |
|------|----------------|
| Home `/` | Landing page — links to register or sign in |
| Register `/register` | Create a new account — step 1: fill in details; step 2: paste email verification token to activate |
| Login `/login` | Sign in; link to forgot password |
| Forgot Password `/forgot-password` | Enter email → receive token by email → paste token → set new password |
| Dashboard `/dashboard` | See counts: unread notes, inbox total, sent total, contacts |
| Contacts `/contacts` | Search users, add them as contacts, set a nickname, remove; paginated list; Public Profiles section shows users with public profiles |
| Notes `/notes` | Compose tab: write and send a note; Sent tab: view sent notes with filters, sort, and pagination |
| Inbox `/inbox` | Read notes sent to you; filter, sort, and paginate; click View for full detail |
| Profile `/profile` | See your own account info; toggle public/private visibility |

---

## Key features explained simply

**Authentication**
Registration is a two-step process. Step 1: fill in name, username, email, and password — the server creates your account and sends a verification token to your email. Step 2: paste the token to verify your email address — you are then automatically signed in and taken to the dashboard. On login, the server checks your password and confirms your email is verified before issuing a JWT.

**Contacts**
You can only send notes to people in your contact list. You search by username or email, click to add, optionally give them a nickname. You can edit the nickname or remove the contact at any time. Your contacts list is paginated (10 per page). A Public Profiles section below your contacts shows all users who have set their profile to public — you can add them directly from there.

**Public Profiles**
Any user can make their profile public from the Profile page. Public profiles appear in the Public Profiles section on every other user's Contacts page, making it easy to discover and add people without searching.

**Notes**
Pick a contact from a dropdown, write a subject and message (up to 5000 characters), and send. The note appears in the recipient's inbox immediately on their next load. You can view your sent notes, filter them by date range, and sort by recipient name, email, or date.

**Inbox**
Shows all notes sent to you, paginated (10 per page). Unread notes have a green dot. Click View to open the full note in a modal — this also marks it as read. Use the date range filter and sort buttons to fetch matching notes from the server. Pagination resets to page 1 when filters or sort change.

**Notes / Sent**
Same filter, sort, and pagination controls on the Sent tab. All filtering, sorting, and pagination is handled by the Express server.

**Forgot Password**
Enter your registered email and click Continue. The server generates a one-time reset token (valid for 1 hour) and sends it to your email address as a styled HTML email. Go to the reset page, paste the token, enter and confirm your new password, and you're done. The token never appears in the API response.

---

## How the code is organised

```
MEANAuth_App/
├── angular-client/     ← Everything the browser runs (TypeScript + HTML + CSS)
│   └── src/app/
│       ├── _services/  ← HTTP calls to the backend (auth, contacts, notes)
│       ├── _classes/   ← Data shapes (User, Note, Contact)
│       └── [pages]/    ← One folder per page/component
│
└── express-server/     ← Everything the server runs (Node.js)
    ├── config/         ← Database connection, JWT/Passport setup
    ├── models/         ← MongoDB schemas (User, Contact, Note)
    └── routes/         ← API endpoints (/users, /contacts, /notes)
```

---

## Technology choices — why each one

| Technology | Why it's here |
|-----------|--------------|
| MongoDB | Stores data as flexible JSON-like documents; no rigid table schema needed |
| Express.js | Minimal Node.js web framework; easy to define REST API routes |
| Angular | Structured TypeScript SPA framework; handles routing, forms, HTTP |
| Node.js | Runs JavaScript on the server; same language as the frontend |
| JWT | Stateless auth — server doesn't need to store sessions |
| bcryptjs | Slow password hashing with salt — protects against brute force |
| Mongoose | Adds schemas, validation, and helper methods on top of MongoDB |
| passport-jwt | Middleware that extracts and verifies the JWT on every protected request |

---

## Running it locally (short version)

1. Make sure MongoDB is running (`net start MongoDB` on Windows)
2. In one terminal: `cd MEANAuth_App/express-server && npm install && npm start`
3. In another terminal: `cd MEANAuth_App/angular-client && npm install && npm start`
4. Open http://localhost:4200

> Full setup instructions are in `README.md`. Deep technical documentation is in `PROJECT_DOCS.md`.

---

## Security measures (what's protecting the app)

| Measure | What it does |
|---|---|
| `helmet` | Sets 15+ secure HTTP headers automatically (anti-XSS, anti-clickjacking, hides server info) |
| Rate limiting | Auth endpoints capped at 20 requests / IP / 15 min — blocks brute force |
| `express-mongo-sanitize` | Strips `$` and `.` from all inputs — blocks NoSQL injection attacks |
| Body size limit | Rejects request bodies over 10kb — prevents payload attacks |
| CORS restriction | Only the Angular client origin is allowed — no wildcard |
| Input validation | All mutation routes check types, lengths, and formats before touching the DB |
| bcrypt password hashing | Passwords stored as salted hashes — never plain text |
| JWT expiry | Tokens expire after 7 days — stale tokens are rejected automatically |

---

## Known limitations (honest summary)

- Verification and reset tokens live in server memory — they vanish if the server restarts
- Rate limiter state is also in-memory — same caveat
- No real-time updates — inbox count only refreshes when you load the page
- API URL is hardcoded to `localhost:3000` — needs changing for deployment
