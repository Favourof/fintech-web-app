# Fintech Web App API

Backend API for user authentication, wallet management, wallet-to-wallet transfers, and Paystack deposit integration.

## Tech Stack

- Node.js
- Express
- MongoDB + Mongoose
- JWT authentication
- Paystack (test/live payment initialization + webhook handling)

## Features

- User registration and login
- Email verification (token-based)
- Set transaction PIN (4 digits, verified users only)
- Auto-create wallet on registration
- View wallet details
- Wallet-to-wallet transfer with:
  - PIN validation
  - balance checks
  - ledger entries
  - transaction record
- Paystack deposit initialization
- Paystack webhook to credit wallet

## Project Structure

```text
src/
  app.js
  server.js
  config/
    db.js
    env.js
  middlewares/
    auth.middleware.js
    validate.middleware.js
  modules/
    auth/
    wallet/
    transaction/
    ledger/
    bank/
```

## Prerequisites

- Node.js 18+ (Node 20+ recommended)
- MongoDB running locally or remotely
- Paystack account (Test mode for local development)

## Installation

1. Clone and open the project.
2. Install dependencies:

```bash
npm install
```

3. Create `.env` from template:

```bash
cp .env.template .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.template .env
```

4. Fill environment variables in `.env`.
5. Start server:

```bash
npm run dev
```

## Environment Variables

Use this format in `.env`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/fintech
JWT_SECRET=your_long_random_secret
NODE_ENV=development

PAYSTACK_SECRET_KEY=sk_test_xxxxxxxxxxxxxxxxx
PAYSTACK_PUBLIC_KEY=pk_test_xxxxxxxxxxxxxxxxx
PAYSTACK_CALLBACK_URL=https://your-ngrok-domain.ngrok-free.app/payment/success
```

Notes:

- `PAYSTACK_CALLBACK_URL` is the browser redirect URL after payment, not webhook.
- In your current `.env.template`, `PAYSTACK_PUPLIC_KEY` is misspelled. Use `PAYSTACK_PUBLIC_KEY` going forward.

## Running with Paystack on Localhost (ngrok)

Because Paystack must reach your server over public HTTPS, use `ngrok` for webhook/callback during local testing.

1. Start your API:

```bash
npm run dev
```

2. Start ngrok:

```bash
ngrok http 5000
```

3. Copy ngrok HTTPS URL, for example:

```text
https://abc123.ngrok-free.app
```

4. Set `.env`:

```env
PAYSTACK_CALLBACK_URL=https://abc123.ngrok-free.app/payment/success
```

5. In Paystack Dashboard (Test Mode), set webhook URL to:

```text
https://abc123.ngrok-free.app/api/bank/paystack/webhook
```

Important:

- Callback URL: user redirect (`GET /payment/success`)
- Webhook URL: Paystack event delivery (`POST /api/bank/paystack/webhook`)

## API Base URL

```text
http://localhost:5000
```

## Authentication

Protected routes require:

```http
Authorization: Bearer <jwt_token>
```

## Endpoints

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/verify-email/:token`
- `POST /api/auth/set-transaction-pin` (auth required)

Register body:

```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "phone": "08012345678",
  "password": "secret123"
}
```

Set transaction PIN body:

```json
{
  "pin": "1234"
}
```

### Wallet

- `GET /api/wallet/me` (auth required)
- `POST /api/wallet/transfer` (auth required)

Transfer body:

```json
{
  "receiverWalletNumber": "8012345678",
  "amount": 200,
  "transactionPin": "1234"
}
```

### Paystack Deposit

- `POST /api/bank/paystack/initialize` (auth required)
- `POST /api/bank/paystack/webhook` (no auth, Paystack only)
- `GET /payment/success` (user redirect page/JSON)

Initialize body:

```json
{
  "amount": 200
}
```

Response includes:

- `authorization_url`
- `access_code`
- `reference`

## Postman Test Flow (Recommended)

1. Register user: `POST /api/auth/register`
2. Copy `verificationToken` from response
3. Verify email: `GET /api/auth/verify-email/:token`
4. Login: `POST /api/auth/login` and copy JWT
5. Set PIN: `POST /api/auth/set-transaction-pin` with JWT
6. Initialize deposit: `POST /api/bank/paystack/initialize` with JWT
7. Open `authorization_url` and complete test payment
8. Confirm webhook hit in server logs
9. Check wallet: `GET /api/wallet/me`
10. Test transfer: `POST /api/wallet/transfer`

## Validation Error Format

Validation middleware returns a single message:

```json
{
  "message": "Amount must be a number greater than 0"
}
```

## Webhook Signature Verification

`/api/bank/paystack/webhook` verifies `x-paystack-signature` using `PAYSTACK_SECRET_KEY`.
Do not disable this in production.

## Notes on Transfers and MongoDB

- Transfer logic attempts MongoDB transaction mode first.
- If your MongoDB is standalone (no replica set), it falls back to non-transaction mode.
- For production, run MongoDB replica set for stronger consistency guarantees.

## Scripts

- `npm run dev` - start with nodemon

## Troubleshooting

- `Cannot GET /payment/success`
  - Ensure `PAYSTACK_CALLBACK_URL` points to `/payment/success`.
- `Transaction numbers are only allowed on a replica set member or mongos`
  - Expected on standalone MongoDB; fallback is implemented.
- `Invalid signature` on webhook
  - Confirm Paystack webhook URL, test secret key, and raw body handling.
- `Wallet not found`
  - Ensure user registration completed and wallet was auto-created.

## License

ISC
