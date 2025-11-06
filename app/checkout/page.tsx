'use client'

import { useSearchParams, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Elements } from '@stripe/react-stripe-js'
import { getStripe } from '@/lib/stripe'
import { getProductById } from '@/lib/products'
import CheckoutForm from '@/components/CheckoutForm'
import type { Product } from '@/types'

export default function CheckoutPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [product, setProduct] = useState<Product | null>(null)
  const stripePromise = getStripe()

  useEffect(() => {
    const productId = searchParams.get('product')
    if (!productId) {
      router.push('/')
      return
    }

    const foundProduct = getProductById(productId)
    if (!foundProduct) {
      router.push('/')
      return
    }

    setProduct(foundProduct)
  }, [searchParams, router])

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl text-gray-600">Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Checkout</h1>
        
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Order Summary</h2>
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="text-4xl mr-4">{product.image}</div>
              <div>
                <p className="font-semibold text-gray-900">{product.name}</p>
                <p className="text-sm text-gray-600">{product.description}</p>
              </div>
            </div>
            <div className="text-xl font-bold text-gray-900">
              ${product.price.toFixed(2)}
            </div>
          </div>
        </div>

        <Elements stripe={stripePromise}>
          <CheckoutForm product={product} />
        </Elements>
      </div>
    </div>
  )
}

