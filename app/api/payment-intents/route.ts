import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { createHash } from 'crypto'
import type { Address, CartItem, NumeralCalculationRequest, NumeralCalculationResponse } from '@/types'

// Generate idempotency key from request data for safe retries
function generateIdempotencyKey(req: { address: Address; cart: CartItem[] }): string {
  const data = JSON.stringify({ address: req.address, cart: req.cart })
  return createHash('sha256').update(data).digest('hex')
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { address, cart } = body

    if (!address || !cart || !Array.isArray(cart) || cart.length === 0) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Validate environment variables
    const stripeSecretKey = process.env.STRIPE_SECRET_KEY
    const numeralApiKey = process.env.NUMERAL_API_KEY

    if (!stripeSecretKey) {
      return NextResponse.json(
        { error: 'Stripe API key not configured' },
        { status: 500 }
      )
    }

    if (!numeralApiKey) {
      return NextResponse.json(
        { error: 'Numeral API key not configured' },
        { status: 500 }
      )
    }

    // Initialize Stripe
    const stripe = new Stripe(stripeSecretKey, {
      apiVersion: '2024-04-10'
    })

    // Recompute with Numeral for safety (same as quote)
    const numeralRequest: NumeralCalculationRequest = {
      customer: {
        address: {
          ...address,
          address_type: 'shipping'
        }
      },
      order_details: {
        customer_currency_code: 'USD',
        tax_included_in_amount: false,
        line_items: cart.map((item: CartItem, index: number) => ({
          reference_line_item_id: `item_${index + 1}`,
          reference_product_id: item.id,
          product_category: item.product_tax_code,
          amount: item.unit_amount,
          quantity: item.quantity
        }))
      }
    }

    // Call Numeral API to recalculate tax
    const numeralResponse = await fetch('https://api.numeralhq.com/tax/calculations', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${numeralApiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(numeralRequest)
    })

    if (!numeralResponse.ok) {
      const errorText = await numeralResponse.text()
      console.error('Numeral API error:', errorText)
      
      // Try to parse the error message from Numeral
      let errorMessage = 'Tax calculation failed'
      try {
        const errorData = JSON.parse(errorText)
        errorMessage = errorData.message || errorData.error || errorMessage
      } catch {
        // If we can't parse it, use the raw text if it's short
        if (errorText.length < 200) {
          errorMessage = errorText
        }
      }
      
      return NextResponse.json(
        { error: errorMessage },
        { status: numeralResponse.status }
      )
    }

    const numeralData: NumeralCalculationResponse = await numeralResponse.json()

    // Calculate subtotal and total
    const subtotal = cart.reduce((sum: number, item: CartItem) => 
      sum + (item.unit_amount * item.quantity), 0
    )
    const totalAmountInCents = numeralData.total_amount_including_tax

    const idempotencyKey = generateIdempotencyKey({ address, cart })

    // Create Stripe PaymentIntent with the total amount (subtotal + tax)
    const paymentIntent = await stripe.paymentIntents.create(
      {
        amount: totalAmountInCents,
        currency: 'usd',
        automatic_payment_methods: {
          enabled: true,
          allow_redirects: 'never'
        },
        metadata: {
          numeral_calculation_id: numeralData.id,
          subtotal_cents: String(subtotal),
          tax_cents: String(numeralData.total_tax_amount)
        }
      },
      {
        // Use idempotency key to prevent duplicate charges on retries
        idempotencyKey: idempotencyKey
      }
    )

    return NextResponse.json({
      clientSecret: paymentIntent.client_secret
    })
  } catch (error) {
    console.error('Payment intent creation error:', error)
    return NextResponse.json(
      { error: 'Payment intent creation failed' },
      { status: 500 }
    )
  }
}

