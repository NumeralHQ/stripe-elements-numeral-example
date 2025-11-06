import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
    title: 'Numeral + Stripe Elements Example',
    description: 'Using the Numeral Tax Engine with Stripe Elements'
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="bg-gray-50 min-h-screen">{children}</body>
    </html>
  )
}

