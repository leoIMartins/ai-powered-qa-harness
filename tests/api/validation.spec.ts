import { buildCheckout } from '../factories/checkout.factory.ts'
import { test, expect } from '../fixtures/test.ts'

test.describe('invalid checkout', { tag: ['@P1', '@BR-05'] }, () => {
  for (const [title, overrides, tags] of [
    ['zero quantity', { quantity: 0 }, ['@BR-01']],
    ['quantity above five', { quantity: 6 }, ['@BR-01']],
    ['fractional quantity', { quantity: 1.5 }, ['@BR-01']],
    ['numeric string quantity', { quantity: '2' }, ['@BR-01']],
    ['unknown coupon', { coupon: 'FREE' }, ['@BR-02']],
    ['lowercase coupon sent directly to the API', { coupon: 'save10' }, ['@BR-02']],
    ['null coupon', { coupon: null }, ['@BR-02']],
    ['unknown payment', { payment: 'pending' }, []],
    ['boolean payment', { payment: true }, []],
    ['unknown scenario', { scenario: 'unknown' }, []],
    ['numeric scenario', { scenario: 1 }, []],
    // JSON serialization omits properties set to undefined.
    ['missing quantity', { quantity: undefined }, []],
    ['missing coupon', { coupon: undefined }, []],
    ['missing payment', { payment: undefined }, []],
    ['missing scenario', { scenario: undefined }, []],
  ] as const) {
    test(title, { tag: [...tags] }, async ({ request, countOrders }) => {
      const before = countOrders()
      const response = await request.post('/api/checkout', {
        data: { ...buildCheckout(), ...overrides },
      })
      expect(response.status()).toBe(400)
      expect(await response.json()).toMatchObject({ error: expect.any(String) })
      expect(countOrders()).toBe(before)
    })
  }
})
