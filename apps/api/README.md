# Nest template

```bash
pnpm install
cp .env.example .env
pnpm db:up    # MongoDB in Docker on localhost:27017
pnpm dev
```

## Setup

1. **MongoDB**: `pnpm db:up` starts it with `docker-compose.yml` (data persists in the `mongo-data` volume; `pnpm db:down` stops it). If port 27017 is taken, run `MONGO_PORT=27018 pnpm db:up` and change the port in `MONGODB_URI`. For a hosted database, point `MONGODB_URI` to it.
2. **Clerk**: `CLERK_SECRET_KEY`. Add a webhook to `/webhooks/clerk` (events `user.created`, `user.updated`, `user.deleted`) and put its signing secret in `CLERK_WEBHOOK_SIGNING_SECRET`.
3. **Stripe**: `STRIPE_SECRET_KEY`. Create one price per product in `catalog.json` and give it the same lookup key. Plans with `interval: month|year` are subscriptions; `lifetime` plans and packs are one-time payments.
4. **Stripe webhook**: send `checkout.session.completed`, `invoice.paid` and `customer.subscription.*` to `/webhooks/stripe`. Locally: `stripe listen --forward-to localhost:3000/webhooks/stripe` and copy the `whsec_` into `STRIPE_WEBHOOK_SECRET`.
5. `FRONTEND_URL` must match the React app's origin (CORS and Clerk's authorized party). `FREE_CREDITS` sets the welcome credits (default 10).
