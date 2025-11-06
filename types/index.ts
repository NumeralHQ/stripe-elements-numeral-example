// Product types

export type ProductTaxCode = 'GENERAL_MERCHANDISE' | 'SAAS_GENERAL'
export interface Product {
  id: string
  name: string
  price: number // in dollars
  description: string
  category: ProductTaxCode
  image: string
}

// Cart item
export interface CartItem {
  id: string
  name: string
  unit_amount: number // in cents
  quantity: number
  product_tax_code?: ProductTaxCode
}

// Address types
export interface Address {
  address_line_1: string
  address_line_2?: string
  address_city: string
  address_province: string
  address_postal_code: string
  address_country: string
}

// Numeral API types
export interface NumeralLineItem {
  reference_line_item_id: string
  reference_product_id: string
  product_category?: ProductTaxCode
  product_tax_code?: string
  amount: number // in cents
  quantity: number
}

export interface NumeralCalculationRequest {
  customer: {
    address: Address & { address_type: 'shipping' }
  }
  order_details: {
    customer_currency_code: string
    tax_included_in_amount: boolean
    line_items: NumeralLineItem[]
  }
}

export interface TaxJurisdiction {
  jurisdiction_name: string
  rate_type: string
  tax_rate: number
  fee_amount: number
}

export interface NumeralCalculationResponse {
  id: string
  total_tax_amount: number
  total_amount_excluding_tax: number
  total_amount_including_tax: number
  line_items: Array<{
    tax_jurisdictions: TaxJurisdiction[]
    tax_amount: number
  }>
  testmode: boolean
}

// API response types
export interface TaxCalculationResponse {
  calculationId: string
  subtotal: number // in cents
  tax: number // in cents
  total: number // in cents
  breakdown: NumeralCalculationResponse['line_items']
}

export interface TransactionResponse {
  id: string
  object: string
  calculation_id: string
  reference_order_id: string
  filing_currency_code: string
  customer_currency_code: string
  transaction_processed_at: number
  testmode: boolean
}

