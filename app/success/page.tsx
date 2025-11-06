'use client'

import { useSearchParams } from 'next/navigation'
import Link from 'next/link'

export default function SuccessPage() {
  const searchParams = useSearchParams()
  const paymentIntentId = searchParams.get('payment_intent')
  const transactionId = searchParams.get('transaction_id')

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <div className="mb-6">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-8 h-8 text-green-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Payment Successful!
            </h1>
            <p className="text-lg text-gray-600">
              Thank you for your order
            </p>
          </div>

          <div className="mb-6 space-y-3">
            {paymentIntentId && (
              <div className="p-4 bg-gray-50 rounded-md">
                <p className="text-sm text-gray-600 mb-1">Stripe Payment ID:</p>
                <p className="font-mono text-sm text-gray-900 break-all">
                  {paymentIntentId}
                </p>
              </div>
            )}
            
            {transactionId && (
              <div className="p-4 bg-gray-50 rounded-md">
                <p className="text-sm text-gray-600 mb-1">Numeral Transaction ID:</p>
                <p className="font-mono text-sm text-gray-900 break-all">
                  {transactionId}
                </p>
              </div>
            )}
          </div>

          <div className="space-y-4">
            <p className="text-gray-700">
              Your order has been successfully processed with accurate sales tax
              calculation powered by Numeral.
            </p>
            
            <div className="pt-6">
              <Link
                href="/"
                className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-8 rounded-lg transition-colors"
              >
                Return to Store
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-8 bg-blue-50 rounded-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-2">
            What Just Happened?
          </h2>
          <ul className="space-y-2 text-gray-700">
            <li className="flex items-start">
              <span className="text-blue-600 mr-2">•</span>
              <span>Numeral calculated accurate sales tax based on your shipping address</span>
            </li>
            <li className="flex items-start">
              <span className="text-blue-600 mr-2">•</span>
              <span>The tax calculation ID was saved to the Stripe PaymentIntent metadata</span>
            </li>
            <li className="flex items-start">
              <span className="text-blue-600 mr-2">•</span>
              <span>Stripe processed the payment securely with the total (subtotal + tax)</span>
            </li>
            <li className="flex items-start">
              <span className="text-blue-600 mr-2">•</span>
              <span>The transaction was stored in Numeral for compliance reporting and tax filing</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  )
}

