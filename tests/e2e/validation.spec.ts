import { placeOrder } from '../actions/checkout-ui.ts'
import { expect, test } from '../fixtures/test.ts'

test(
  'invalid coupon shows an error and allows correction without reloading',
  {
    tag: ['@P1', '@BR-02', '@BR-05'],
  },
  async ({ checkoutPage: ui, countOrders }) => {
    const before = countOrders()
    await placeOrder(ui, { coupon: 'FREE' })
    await expect(ui.status).toHaveText('Check quantity, coupon, payment and scenario.')
    await expect(ui.total).toHaveText('—')
    await expect(ui.storedOrder).toBeHidden()
    expect(countOrders()).toBe(before)

    await ui.coupon.fill('SAVE10')
    await ui.submit.click()
    await expect(ui.status).toHaveText('Order confirmed')
    await expect(ui.total).toHaveText('$18.00')
    await expect(ui.storedOrder).toBeVisible()
    expect(countOrders()).toBe(before + 1)
  },
)

for (const quantity of ['', '0', '6', '1.5']) {
  test(
    `browser blocks invalid quantity: ${quantity || 'empty'}`,
    {
      tag: ['@P1', '@BR-01', '@BR-05'],
    },
    async ({ checkoutPage: ui, countOrders }) => {
      const before = countOrders()
      await ui.quantity.fill(quantity)
      await ui.submit.click()
      await expect(ui.invalidQuantity).toBeFocused()
      await expect(ui.status).toHaveText('Waiting for checkout')
      await expect(ui.storedOrder).toBeHidden()
      expect(countOrders()).toBe(before)
    },
  )
}
