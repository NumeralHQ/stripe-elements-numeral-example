import { NextRequest, NextResponse } from 'next/server'
import type { Address, CartItem, NumeralCalculationRequest, NumeralCalculationResponse } from '@/types'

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

    // Validate environment variable
    const numeralApiKey = process.env.NUMERAL_API_KEY
    if (!numeralApiKey) {
      return NextResponse.json(
        { error: 'Numeral API key not configured' },
        { status: 500 }
      )
    }

    // Build the Numeral API request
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

    // Call Numeral API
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

    // Calculate subtotal from cart
    const subtotal = cart.reduce((sum: number, item: CartItem) => 
      sum + (item.unit_amount * item.quantity), 0
    )

    // Calculate fee_amount for each jurisdiction
    const lineItemsWithFees = numeralData.line_items.map(lineItem => ({
      ...lineItem,
      tax_jurisdictions: lineItem.tax_jurisdictions.map(jurisdiction => ({
        ...jurisdiction,
        fee_amount: Math.round(subtotal * jurisdiction.tax_rate)
      }))
    }))

    // Return amounts in cents for consistency
    const response = {
      calculationId: numeralData.id,
      subtotal: subtotal,
      tax: numeralData.total_tax_amount,
      total: numeralData.total_amount_including_tax,
      breakdown: lineItemsWithFees
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error('Tax calculation error:', error)
    return NextResponse.json(
      { error: 'Tax calculation failed' },
      { status: 500 }
    )
  }
}

