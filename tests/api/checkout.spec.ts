import { buildCheckout } from '../factories/checkout.factory.ts'
import { test, expect } from '../fixtures/test.ts'

const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i

for (const { title, tags, quantity, coupon, amounts } of [
  {
    title: 'SAVE10 discounts two notebooks exactly once',
    tags: ['@P0', '@smoke'],
    quantity: 2,
    coupon: 'SAVE10',
    amounts: { subtotal: 4000, discount: 400, total: 3600 },
  },
  {
    title: 'minimum quantity costs full price without a coupon',
    tags: ['@P1'],
    quantity: 1,
    coupon: '',
    amounts: { subtotal: 2000, discount: 0, total: 2000 },
  },
  {
    title: 'maximum quantity costs full price without a coupon',
    tags: ['@P1'],
    quantity: 5,
    coupon: '',
    amounts: { subtotal: 10000, discount: 0, total: 10000 },
  },
] as const) {
  test(
    title,
    { tag: [...tags, '@BR-01', '@BR-02', '@BR-03'] },
    async ({ checkout, countOrders }) => {
      const before = countOrders()
      const response = await checkout.submit(buildCheckout({ quantity, coupon }))
      expect(response.status()).toBe(201)
      const receipt = await response.json()
      expect(receipt).toMatchObject({
        ...amounts,
        approved: true,
        orderId: expect.stringMatching(uuid),
      })
      expect(countOrders()).toBe(before + 1)

      const stored = await checkout.getOrder(receipt.orderId)
      expect(stored.status()).toBe(200)
      expect(await stored.json()).toEqual(receipt)
      expect(countOrders()).toBe(before + 1)
    },
  )
}

test(
  'declined payment returns no ID and creates no order',
  { tag: ['@P0', '@smoke', '@BR-04'] },
  async ({ checkout, countOrders }) => {
    const before = countOrders()
    const response = await checkout.submit(
      buildCheckout({ quantity: 2, coupon: 'SAVE10', payment: 'decline' }),
    )
    expect(response.status()).toBe(402)
    expect(await response.json()).toMatchObject({ approved: false, orderId: null })
    expect(countOrders()).toBe(before)
  },
)

test(
  'identical approved submissions create distinct retrievable orders',
  { tag: ['@P0', '@BR-03'] },
  async ({ checkout, countOrders }) => {
    const before = countOrders()
    const data = buildCheckout()
    const receipts = []
    for (let attempt = 1; attempt <= 2; attempt++) {
      const response = await checkout.submit(data)
      expect(response.status()).toBe(201)
      const receipt = await response.json()
      expect(receipt).toMatchObject({ approved: true, orderId: expect.stringMatching(uuid) })
      expect(countOrders()).toBe(before + attempt)
      receipts.push(receipt)
    }
    expect(receipts[0].orderId).not.toBe(receipts[1].orderId)
    for (const receipt of receipts) {
      const stored = await checkout.getOrder(receipt.orderId)
      expect(stored.status()).toBe(200)
      expect(await stored.json()).toEqual(receipt)
    }
  },
)
