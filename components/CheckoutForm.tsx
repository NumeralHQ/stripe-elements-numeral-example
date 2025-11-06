'use client'

import { useState, useEffect, useCallback, useMemo, FormEvent } from 'react'
import { CardElement, AddressElement, useStripe, useElements } from '@stripe/react-stripe-js'
import { useRouter } from 'next/navigation'
import { getProductTaxCode } from '@/lib/products'
import type { Product, Address, TaxCalculationResponse, CartItem } from '@/types'
import type { StripeAddressElementChangeEvent } from '@stripe/stripe-js'

interface CheckoutFormProps {
  product: Product
}

export default function CheckoutForm({ product }: CheckoutFormProps) {
  const stripe = useStripe()
  const elements = useElements()
  const router = useRouter()
  
  const cart: CartItem[] = useMemo(() => [
    {
      id: product.id,
      name: product.name,
      unit_amount: Math.round(product.price * 100), // convert to cents
      quantity: 1,
      product_tax_code: getProductTaxCode(product.category)
    }
  ], [product.id, product.name, product.price, product.category])
  
  // Address state - storing the last valid complete address
  const [address, setAddress] = useState<Address | null>(null)
  const [addressComplete, setAddressComplete] = useState(false)
  
  // Tax calculation state
  const [taxData, setTaxData] = useState<TaxCalculationResponse | null>(null)
  const [calculatingTax, setCalculatingTax] = useState(false)
  const [taxError, setTaxError] = useState<string | null>(null)
  
  // Payment state
  const [processing, setProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Call tax calculation API
  const calculateTax = useCallback(async (addressToUse: Address) => {
    setCalculatingTax(true)
    setTaxError(null)
    
    try {
      const response = await fetch('/api/tax/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          address: addressToUse,
          cart: cart
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Tax calculation failed')
      }

      const data = await response.json()
      setTaxData(data)
    } catch (err) {
      setTaxError(err instanceof Error ? err.message : 'Tax calculation failed')
      setTaxData(null)
    } finally {
      setCalculatingTax(false)
    }
  }, [cart])

  // Listen to Address Element changes - only re-quote when address is complete
  useEffect(() => {
    if (!elements) return

    const addressElement = elements.getElement('address')
    if (!addressElement) return

    // Handle address changes
    const handleAddressChange = async (event: StripeAddressElementChangeEvent) => {
      // Only calculate tax when address is complete
      if (!event.complete) {
        setAddressComplete(false)
        return
      }

      setAddressComplete(true)
      
      // Convert Stripe address format to Numeral Address format
      const stripeAddress = event.value.address
      const formattedAddress: Address = {
        address_line_1: stripeAddress.line1 || '',
        address_line_2: stripeAddress.line2 || '',
        address_city: stripeAddress.city || '',
        address_province: stripeAddress.state || '',
        address_postal_code: stripeAddress.postal_code || '',
        address_country: stripeAddress.country || 'US'
      }

      setAddress(formattedAddress)
      await calculateTax(formattedAddress)
    }

    addressElement.on('change', handleAddressChange)

    return () => {
      addressElement.off('change', handleAddressChange)
    }
  }, [elements, calculateTax])

  // Handle payment submission
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    
    if (!stripe || !elements) {
      return
    }

    if (!addressComplete || !address) {
      setError('Please complete the shipping address')
      return
    }

    if (!taxData) {
      setError('Please wait for tax calculation to complete')
      return
    }

    setProcessing(true)
    setError(null)

    try {
      // Create payment intent and confirm payment with Stripe's CardElement
      const piResponse = await fetch('/api/payment-intents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          address,
          cart: cart
        })
      })

      if (!piResponse.ok) {
        const errorData = await piResponse.json()
        throw new Error(errorData.error || 'Payment intent creation failed')
      }

      const { clientSecret } = await piResponse.json()

      // Confirm payment with Stripe using CardElement
      const cardElement = elements.getElement(CardElement)
      if (!cardElement) {
        throw new Error('Card element not found')
      }

      const { error: stripeError, paymentIntent } = await stripe.confirmCardPayment(
        clientSecret,
        {
          payment_method: {
            card: cardElement,
            billing_details: {
              address: {
                line1: address.address_line_1,
                line2: address.address_line_2 || undefined,
                city: address.address_city,
                state: address.address_province,
                postal_code: address.address_postal_code,
                country: address.address_country
              }
            }
          }
        }
      )

      if (stripeError) {
        throw new Error(stripeError.message)
      }

      if (paymentIntent?.status === 'succeeded') {
        // Create transaction in Numeral
        let transactionId = ''
        try {
          const transactionResponse = await fetch('/api/transaction', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              calculationId: taxData.calculationId,
              paymentIntentId: paymentIntent.id,
            }),
          })
          
          if (transactionResponse.ok) {
            const transactionData = await transactionResponse.json()
            transactionId = transactionData.id
          }
        } catch (err) {
          console.error('Transaction recording failed:', err)
        }

        const params = new URLSearchParams({
          payment_intent: paymentIntent.id,
          ...(transactionId && { transaction_id: transactionId })
        })
        router.push(`/success?${params.toString()}`)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Payment failed')
      setProcessing(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-6">Shipping Address</h2>
      
      {/* Stripe Address Element */}
      <div className="mb-6">
        <AddressElement
          options={{
            mode: 'shipping',
            defaultValues: {
              address: {
                country: 'US'
              }
            }
          }}
        />
      </div>

      {/* Tax calculation status */}
      {calculatingTax && (
        <div className="mb-6 p-4 bg-blue-50 rounded-md">
          <p className="text-blue-700">Calculating tax...</p>
        </div>
      )}

      {taxError && (
        <div className="mb-6 p-4 bg-red-50 rounded-md">
          <p className="text-red-700">{taxError}</p>
        </div>
      )}

      {/* Order totals */}
      {taxData && (
        <div className="mb-6 p-4 bg-gray-50 rounded-md">
          <div className="space-y-2">
            <div className="flex justify-between text-gray-700">
              <span>Subtotal:</span>
              <span>${(taxData.subtotal / 100).toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-700">
              <span>Sales Tax:</span>
              <span>${(taxData.tax / 100).toFixed(2)}</span>
            </div>
            {taxData.breakdown[0]?.tax_jurisdictions && taxData.breakdown[0].tax_jurisdictions.length > 0 && (
              <div className="pl-4 space-y-1 text-sm text-gray-600">
                {taxData.breakdown[0].tax_jurisdictions.map((jurisdiction, idx) => (
                  <div key={idx} className="flex justify-between">
                    <span>{jurisdiction.jurisdiction_name} ({(jurisdiction.tax_rate * 100).toFixed(2)}%):</span>
                    <span>${(jurisdiction.fee_amount / 100).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            )}
            <div className="flex justify-between text-lg font-bold text-gray-900 pt-2 border-t border-gray-300">
              <span>Total:</span>
              <span>${(taxData.total / 100).toFixed(2)}</span>
            </div>
          </div>
        </div>
      )}

      {/* Payment section */}
      <h2 className="text-xl font-semibold text-gray-900 mb-4">Payment Information</h2>
      
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Card Details
        </label>
        <div className="p-3 border border-gray-300 rounded-md">
          <CardElement
            options={{
              style: {
                base: {
                  fontSize: '16px',
                  color: '#424770',
                  '::placeholder': {
                    color: '#aab7c4',
                  },
                },
                invalid: {
                  color: '#9e2146',
                },
              },
            }}
          />
        </div>
        <p className="mt-2 text-sm text-gray-500">
          Test card: 4242 4242 4242 4242
        </p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 rounded-md">
          <p className="text-red-700">{error}</p>
        </div>
      )}

      <button
        type="submit"
        disabled={!stripe || processing || !taxData || calculatingTax}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-lg transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
      >
        {processing ? 'Processing...' : `Pay $${taxData ? (taxData.total / 100).toFixed(2) : product.price.toFixed(2)}`}
      </button>
    </form>
  )
}

