import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { calculationId, paymentIntentId } = await request.json()

    if (!calculationId || !paymentIntentId) {
      return NextResponse.json(
        { error: 'Missing required fields: calculationId and paymentIntentId' },
        { status: 400 }
      )
    }

    const apiKey = process.env.NUMERAL_API_KEY
    if (!apiKey) {
      return NextResponse.json(
        { error: 'Numeral API key not configured' },
        { status: 500 }
      )
    }

    const response = await fetch('https://api.numeralhq.com/tax/transactions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        calculation_id: calculationId,
        reference_order_id: paymentIntentId,
      }),
    })

    if (!response.ok) {
      const errorData = await response.json()
      let errorMessage = errorData.error.error_message || 'Transaction creation failed'
      
      return NextResponse.json({ error: errorMessage }, { status: response.status })
    }

    return NextResponse.json(await response.json())

  } catch (error) {
    console.error('Transaction creation error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Transaction creation failed' },
      { status: 500 }
    )
  }
}

