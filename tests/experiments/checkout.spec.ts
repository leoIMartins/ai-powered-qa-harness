import { writeFile } from 'node:fs/promises'
import { placeOrder } from '../actions/checkout-ui.ts'
import { test, expect } from '../fixtures/test.ts'

for (const { title, rule, payment, scenario } of [
  {
    title: 'SAVE10 reduces the subtotal by ten percent once',
    rule: '@BR-02',
    payment: 'approve',
    scenario: 'double-discount',
  },
  {
    title: 'a declined payment creates no order',
    rule: '@BR-04',
    payment: 'decline',
    scenario: 'false-approval',
  },
] as const) {
  test(title, { tag: rule }, async ({ page, checkoutPage: ui, countOrders }, testInfo) => {
    const before = countOrders()
    const cart = { quantity: 2, coupon: 'SAVE10', payment }
    const [response] = await Promise.all([
      page.waitForResponse('/api/checkout'),
      placeOrder(ui, { ...cart, scenario }),
    ])
    await expect(ui.submit).toBeEnabled()
    expect(response.request().postDataJSON()).toMatchObject({ ...cart, scenario })
    const receipt = await response.json()
    const ordersCreated = countOrders() - before

    // Keep observations separate from raw traces, scenario names and order IDs.
    const observation = {
      ...cart,
      httpStatus: response.status(),
      subtotal: receipt.subtotal,
      discount: receipt.discount,
      total: receipt.total,
      approved: receipt.approved,
      hasOrderId: receipt.orderId != null,
      ordersCreated,
    }
    const path = testInfo.outputPath('checkout-observation.json')
    await writeFile(path, JSON.stringify(observation, null, 2))
    await testInfo.attach('checkout-observation.json', { path, contentType: 'application/json' })

    // Collect all violations in one failed result, including persistence side effects.
    if (payment === 'approve') {
      expect.soft(response.status()).toBe(201)
      expect.soft(receipt).toMatchObject({
        approved: true,
        subtotal: 4000,
        discount: 400,
        total: 3600,
        orderId: expect.any(String),
      })
      expect.soft(ordersCreated).toBe(1)
      await expect.soft(ui.total).toHaveText('$36.00')
    } else {
      expect.soft(response.status()).toBe(402)
      expect.soft(receipt).toMatchObject({ approved: false, orderId: null })
      expect.soft(ordersCreated).toBe(0)
      await expect.soft(ui.status).toHaveText('Payment declined')
      await expect.soft(ui.storedOrder).toBeHidden()
    }
  })
}
