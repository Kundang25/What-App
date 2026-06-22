# AIStaff — AI Operating System for Small Businesses

Multi-tenant SaaS platform that replaces or assists reception, sales, support, lead management, and follow-ups — starting with **WhatsApp AI** and **website chat**.

## MVP (v0.1)

- Authentication (password + email OTP)
- 4-step business onboarding
- Knowledge base (PDF, DOCX, TXT, CSV + FAQs) with RAG
- Website chat widget (React + embeddable `widget.js`)
- WhatsApp webhook integration
- Lead capture from conversations
- Dashboard + analytics

## Tech stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 15, TypeScript, Tailwind |
| Backend | Node.js, Express |
| Database | PostgreSQL (Prisma) |
| Cache / Queue | Redis, BullMQ (ready) |
| Vector DB | Qdrant |
| AI | OpenAI (GPT-4o-mini + embeddings) |

## Quick start

### 1. Infrastructure

```bash
docker compose up -d
cp .env.example .env
# Edit .env — set JWT_SECRET and OPENAI_API_KEY
```

### 2. Install & database

```bash
npm install
npm run db:push
```

### 3. Run

```bash
npm run dev
```

- Web: http://localhost:3000
- API: http://localhost:4000

## Project structure

```
apps/
  api/          Express API + Prisma + AI pipeline
  web/          Next.js marketing + dashboard
packages/
  shared/       Types and constants
```

## API routes

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Password login |
| POST | `/api/auth/otp/request` | Send OTP |
| POST | `/api/auth/otp/verify` | Verify OTP |
| POST | `/api/business` | Create business (onboarding) |
| GET | `/api/business/me` | Current business |
| POST | `/api/knowledge/documents/upload` | Upload document |
| POST | `/api/chat/:businessId` | Public chat (widget) |
| GET | `/api/leads` | List leads |
| GET | `/api/analytics/dashboard` | Analytics |
| GET/POST | `/api/whatsapp/webhook` | Meta WhatsApp |

## Embed website widget

```html
<script>
  window.AIStaff = {
    businessId: "YOUR_BUSINESS_ID",
    apiUrl: "https://api.yourdomain.com"
  };
</script>
<script src="https://yourdomain.com/widget.js"></script>
```

Or use the React `<ChatWidget businessId="..." />` component.

## WhatsApp setup

1. Create Meta WhatsApp Business app
2. Set `WHATSAPP_VERIFY_TOKEN`, `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`
3. Webhook URL: `https://api.yourdomain.com/api/whatsapp/webhook`

## Roadmap (post-MVP)

- Full CRM (tags, filters, notes)
- Appointment booking + calendar sync
- AI follow-up scheduler
- Billing (Razorpay / Stripe)
- Multi-agent router
- Voice AI
- Super admin dashboard

## Product vision

The chatbot is one feature. The product is an **AI operating system** for small businesses — one workspace, isolated multi-tenant data, and modules that grow with customer demand.
