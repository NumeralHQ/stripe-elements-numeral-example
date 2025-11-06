import { Product, ProductTaxCode } from '@/types'

// Product catalog with tax codes
export const products: Product[] = [
  {
    id: 'prod_tshirt',
    name: 'Premium T-Shirt',
    price: 29.99,
    description: 'Comfortable cotton t-shirt with modern fit',
    category: 'GENERAL_MERCHANDISE',
    image: '👕'
  },
  {
    id: 'prod_mug',
    name: 'Coffee Mug',
    price: 14.99,
    description: 'Ceramic mug perfect for your morning coffee',
    category: 'GENERAL_MERCHANDISE',
    image: '☕'
  },
  {
    id: 'prod_laptop',
    name: 'Laptop',
    price: 999.99,
    description: 'High-performance laptop for work and play',
    category: 'GENERAL_MERCHANDISE',
    image: '💻'
  }
]

export function getProductById(id: string): Product | undefined {
  return products.find(p => p.id === id)
}

// Convert product category to product_tax_code
// In the future, you may map different categories to specific tax codes here
// For example: 'Clothing' -> 'GENERAL_MERCHANDISE', 'Software' -> 'SAAS_GENERAL'
export function getProductTaxCode(category: ProductTaxCode): ProductTaxCode {
  return category
}

