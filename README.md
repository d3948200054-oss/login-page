# indrobeam

A Next.js app with user registration, login, and a protected dashboard page.

## Features

- Register with name, email, and password
- Passwords hashed with Argon2id
- Login creates a session cookie (HTTP-only, 7-day expiry)
- Dashboard page requires a valid session
- Same error message for wrong password and wrong email (no user enumeration)
- CSRF protection: mutations check the Origin header

## Setup

```bash
npm install
cp .env.example .env
npx prisma migrate dev --name init
npm run dev
```

Go to [http://localhost:3000](http://localhost:3000)

## API

| Method | Route | Description |
|--------|-------|-------------|
| POST | /api/auth/register | Create account |
| POST | /api/auth/login | Sign in, sets session cookie |
| POST | /api/auth/logout | Clear session |
| GET | /api/me | Get current user (protected) |

## Testing edge cases

- Wrong password → 401 same as wrong email
- Registering existing email → 202 same response as new registration
- Expired session → 401 on /api/me
- POST without Origin header → 403
- Body over 4 KB → 413
- Password under 12 chars → 400 on register

## Stack

- Next.js (App Router)
- Prisma + SQLite
- Argon2id password hashing
- Zod input validation
- Session tokens (SHA-256 hash stored, never the raw token)

## Tests

```bash
npm test
```
