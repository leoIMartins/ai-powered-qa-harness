export const product = { name: 'Field notebook', price: 2000 }
export const scenarios = ['normal', 'double-discount', 'false-approval'] as const

export function checkout(input: unknown) {
  if (!input || typeof input !== 'object') return null
  const { quantity, coupon, payment, scenario } = input as Record<string, unknown>
  if (
    typeof quantity !== 'number' ||
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    quantity > 5 ||
    (coupon !== '' && coupon !== 'SAVE10') ||
    (payment !== 'approve' && payment !== 'decline') ||
    !scenarios.some((mode) => mode === scenario)
  )
    return null

  const subtotal = product.price * quantity
  const discount = coupon ? (subtotal / 10) * (scenario === 'double-discount' ? 2 : 1) : 0
  const approved = payment === 'approve' || scenario === 'false-approval'
  return { subtotal, discount, total: subtotal - discount, approved }
}
