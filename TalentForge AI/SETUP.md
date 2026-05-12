# Resume Insight — Setup Guide

## Prerequisites
- Node.js 18+
- PostgreSQL (local or cloud — Neon, Supabase, Railway, Render all work)
- A Groq API key → https://groq.com

---

## Step 1 — Clone / unzip the project
```bash
cd Resume-Insight-fixed
```

## Step 2 — Create your .env file
```bash
cp .env.example .env
```
Then open `.env` and fill in:
- `DATABASE_URL` — your PostgreSQL connection string
- `GROQ_API_KEY` — your key from groq.com
- `SESSION_SECRET` — any random string, generate with:
  ```bash
  node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
  ```

## Step 3 — Install dependencies
```bash
npm install
```

## Step 4 — Create database tables
```bash
npm run db:push
```
This creates all tables (users, sessions, resumes, interviews, interview_messages).

## Step 5 — Start the app
```bash
npm run dev
```

Open http://localhost:5000 — you'll see the landing page. Click **Login / Signup** to create your account.

---

## For production deployment

```bash
npm run build
npm start
```

Set `NODE_ENV=production` in your environment.

---

## Troubleshooting

**"Missing required environment variables"** → Your .env file is missing or variables aren't set correctly.

**"Connection refused" on db:push** → PostgreSQL isn't running or DATABASE_URL is wrong.

**AI features return errors** → Check your ANTHROPIC_API_KEY is valid and has credits.
