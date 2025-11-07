# Stripe Elements + Numeral Tax Integration

A complete reference implementation showing how to integrate Numeral's tax engine with Stripe Elements checkout.

This demo shows how to:
- Collect shipping addresses with Stripe's Address Element
- Calculate accurate sales tax with Numeral
- Create and confirm payments with Stripe
- Commit transactions in Numeral

## Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Set up environment variables
```bash
cp env.example .env
```

Edit `.env` and add your API keys:
```env
STRIPE_SECRET_KEY=sk_test_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
NUMERAL_API_KEY=sk_test_...
```

### 3. Start the dev server
```bash
npm run dev
```

Open http://localhost:3000

## How It Works

This implementation follows this path:

### The Flow

1. **User enters shipping address** via Stripe's Address Element
2. **Quote tax** - Frontend calls `/api/tax/quote` when address is complete
3. **Display totals** - Show subtotal, tax, and total to the user
4. **User clicks Pay** - Frontend calls `/api/payment-intents`
5. **Server recomputes tax** - Backend recalculates with Numeral for security
6. **Create PaymentIntent** - Backend creates Stripe PaymentIntent with total amount and Numeral calculation ID in metadata
7. **Confirm payment** - Frontend confirms payment using Stripe Elements
8. **Commit tax transaction** - On successful payment, frontend calls `/api/transaction` to record the sale in Numeral

## Testing

**Test Addresses:**
- High tax (CA): 185 Berry St, San Francisco, CA 94107 (~8.6%)
- No tax (OR): 1120 NW Couch St, Portland, OR 97209 (0%)
- Moderate (TX): 301 Congress Ave, Austin, TX 78701 (~8.25%)

**Test Cards:**
- Success: `4242 4242 4242 4242`
- Decline: `4000 0000 0000 0002`

Use any future expiration, any CVC, any ZIP.

**View Finalized Transactions:**

After completing a successful payment, you can view the finalized transactions in the Numeral dashboard at https://dashboard.numeralhq.com/developers/transactions

## Project Structure

```
├── app/
│   ├── api/
│   │   ├── tax/
│   │   │   └── quote/route.ts           # Tax quote endpoint
│   │   ├── payment-intents/route.ts     # Payment creation endpoint
│   │   └── transaction/route.ts         # Transaction commit endpoint
│   ├── checkout/page.tsx                # Checkout page
│   ├── success/page.tsx                 # Success page
│   └── page.tsx                         # Home/product listing
├── components/
│   └── CheckoutForm.tsx                 # Address Element + Card Element + payment flow
├── lib/
│   ├── products.ts                      # Product catalog & tax code mapping
│   ├── stripe.ts                        # Stripe.js initialization
│   └── us-states.ts                     # State utilities
└── types/
    └── index.ts                         # TypeScript types
```

## Recommended Practices

- **Only re-quote when Address Element is complete** - Reduces server load by waiting for valid addresses
- **Always recompute tax server-side** - Never trust client-side calculations before creating PaymentIntent
- **Use idempotency keys** - Prevent duplicate charges on network retries using stable hashes
- **Store Numeral calculation ID** - Save in PaymentIntent metadata for compliance and reconciliation
- **All amounts in cents** - Handle money as integers, convert only for display

## Stack

- Next.js 14
- TypeScript
- Stripe Elements
- Numeral Tax API
- Tailwind CSS

## Resources

- [Numeral Docs](https://docs.numeralhq.com)
- [Stripe Elements](https://stripe.com/docs/stripe-js)
- [Stripe Address Element](https://stripe.com/docs/elements/address-element)
