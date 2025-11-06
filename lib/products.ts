import { Product, ProductTaxCode } from '@/types'

// Product catalog with tax codes
export const products: Product[] = [
  {
    id: 'prod_monthly',
    name: 'Monthly Plan',
    price: 29.99,
    description: 'Perfect for individuals and small teams getting started',
    category: 'SAAS_GENERAL',
    image: '🔄 '
},
{
    id: 'prod_annual',
    name: 'Annual Plan',
    price: 299.99,
    description: 'Best value - save 17% with annual billing',
    category: 'SAAS_GENERAL',
    image: '📅'
  },
  {
    id: 'prod_enterprise',
    name: 'Enterprise Plan',
    price: 999.99,
    description: 'Advanced features and dedicated support for your organization',
    category: 'SAAS_GENERAL',
    image: '🏢'
  }
]

export function getProductById(id: string): Product | undefined {
  return products.find(p => p.id === id)
}

// Convert product category to product_tax_code
// In the future, you may map different categories to specific tax codes here
// For example: 'GENERAL_MERCHANDISE' for physical goods, 'SAAS_GENERAL' for software/subscriptions
export function getProductTaxCode(category: ProductTaxCode): ProductTaxCode {
  return category
}

