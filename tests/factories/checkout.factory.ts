export type CheckoutRequest = {
  quantity: number
  coupon: string
  payment: 'approve' | 'decline'
  scenario: 'normal' | 'double-discount' | 'false-approval'
}

export function buildCheckout(overrides: Partial<CheckoutRequest> = {}): CheckoutRequest {
  return { quantity: 1, coupon: '', payment: 'approve', scenario: 'normal', ...overrides }
}
