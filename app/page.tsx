import Link from 'next/link'
import { products } from '@/lib/products'

export default function Home() {
  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Numeral + Stripe Elements Example
          </h1>
          <p className="text-lg text-gray-600">
            Sales tax calculation with Stripe Elements and Numeral API
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {products.map((product) => (
            <div
              key={product.id}
              className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow"
            >
              <div className="h-48 bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center text-6xl">
                {product.image}
              </div>
              <div className="p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-2">
                  {product.name}
                </h2>
                <p className="text-gray-600 mb-4 h-12">
                  {product.description}
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-bold text-gray-900">
                    ${product.price.toFixed(2)}
                  </span>
                  <Link
                    href={`/checkout?product=${product.id}`}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded-lg transition-colors"
                  >
                    Buy Now
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-16 bg-white rounded-lg shadow-md p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            How It Works
          </h2>
          <div className="space-y-3 text-gray-700">
            <p className="flex items-start">
              <span className="font-semibold text-blue-600 mr-2">1.</span>
              Collect shipping address using Stripe&apos;s Address Element
            </p>
            <p className="flex items-start">
              <span className="font-semibold text-blue-600 mr-2">2.</span>
              Calculate tax server-side via Numeral when address is complete
            </p>
            <p className="flex items-start">
              <span className="font-semibold text-blue-600 mr-2">3.</span>
              Display subtotal, tax, and total to the customer
            </p>
            <p className="flex items-start">
              <span className="font-semibold text-blue-600 mr-2">4.</span>
              Create PaymentIntent with tax included in amount
            </p>
            <p className="flex items-start">
              <span className="font-semibold text-blue-600 mr-2">5.</span>
              Confirm payment using Stripe&apos;s Card Element
            </p>
            <p className="flex items-start">
              <span className="font-semibold text-blue-600 mr-2">6.</span>
              Store the transaction in Numeral for compliance reporting and tax filing
            </p>
          </div>
          <p className="mt-6 text-sm text-gray-600">
            Tax is always recomputed server-side before creating the PaymentIntent to ensure accuracy. After payment succeeds, the transaction is committed to Numeral.
          </p>
        </div>
      </div>
    </div>
  )
}

