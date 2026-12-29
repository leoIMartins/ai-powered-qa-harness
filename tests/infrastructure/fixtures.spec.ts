import { buildCheckout } from '../factories/checkout.factory.ts'
import { test, expect } from '../fixtures/test.ts'
import { withCheckoutServer } from '../support/checkout-server.ts'

test('checkout overrides and mutations stay local to each request', () => {
  const first = buildCheckout({ quantity: 2 })
  expect(first.quantity).toBe(2)
  first.coupon = 'SAVE10'
  expect(buildCheckout()).toEqual({
    quantity: 1,
    coupon: '',
    payment: 'approve',
    scenario: 'normal',
  })
})

test('API actions and the read-only counter use the same worker database', async ({
  checkout,
  countOrders,
}) => {
  const before = countOrders()
  const response = await checkout.submit(buildCheckout())
  expect(response.status()).toBe(201)
  const receipt = await response.json()
  expect(countOrders()).toBe(before + 1)
  const stored = await checkout.getOrder(receipt.orderId)
  expect(stored.status()).toBe(200)
  expect(await stored.json()).toEqual(receipt)
})

test('an occupied port rejects a second server and leaves the owner running', async ({
  server,
  request,
}) => {
  const port = Number(new URL(server.url).port)
  await expect(
    withCheckoutServer(port, async () => {
      throw new Error('Attached to the existing server')
    }),
  ).rejects.toThrow(/EADDRINUSE/)
  expect((await request.get('/health')).status()).toBe(200)
})
