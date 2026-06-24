# Shine Auto Lab — Backend

Express server that receives booking submissions and sends:
- **Telegram notification** to the business owner
- **Google Calendar event** with full booking details

## Setup

```bash
cd backend
npm install
cp .env.example .env   # fill in your real credentials
npm run dev            # local development
```

## Environment Variables

See `.env.example` for all required variables.

### Telegram

1. Message `@BotFather` → `/newbot` → copy the token
2. Message your bot once, then visit:
   `https://api.telegram.org/bot<TOKEN>/getUpdates`
   Copy the `chat.id` value from the response

### Google Calendar

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a project → enable **Google Calendar API**
3. Create a **Service Account** → generate a JSON key
4. Copy `client_email` and `private_key` into `.env`
5. In Google Calendar, share your calendar with the `client_email` and give it **"Make changes to events"** permission
6. Copy the Calendar ID from Calendar Settings → Integrate calendar

## Deploy to Railway

1. Push this `backend/` folder to a GitHub repo (or the root of a monorepo)
2. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
3. Set all environment variables in Railway's **Variables** tab (same keys as `.env`)
4. Railway auto-detects `package.json` and runs `npm start`
5. Copy the generated Railway URL and set it as `BACKEND_URL` in `shine-website/app.js`

## API

### `GET /health`
Returns `{ status: "ok", ts: "<ISO timestamp>" }` — use this to verify the server is running.

### `POST /api/booking`
Body: JSON booking object (see frontend `BookingWizard.submit()`)

Response:
```json
{ "ok": true, "refNum": "ABC123", "telegram": "sent", "calendar": "created" }
```

Both Telegram and Calendar run via `Promise.allSettled` — if one fails, the other still runs and the response still returns `ok: true`.
