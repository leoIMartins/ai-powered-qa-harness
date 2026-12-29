import { placeOrder } from '../actions/checkout-ui.ts'
import { expect, test } from '../fixtures/test.ts'

test(
  'catalog loads with one notebook and normal checkout defaults',
  {
    tag: ['@P1', '@BR-01'],
  },
  async ({ checkoutPage: ui }) => {
    await expect(ui.product).toBeVisible()
    await expect(ui.price).toHaveText('$20.00 each')
    await expect(ui.quantity).toHaveValue('1')
    await expect(ui.coupon).toBeEmpty()
    await expect(ui.payment).toHaveValue('approve')
    await expect(ui.scenario).toHaveValue('normal')
    await expect(ui.submit).toBeEnabled()
    await expect(ui.status).toHaveText('Waiting for checkout')
    await expect(ui.storedOrder).toBeHidden()
  },
)

test(
  'checkout without a coupon displays the full price',
  {
    tag: ['@P1', '@BR-01', '@BR-02', '@BR-03'],
  },
  async ({ checkoutPage: ui, countOrders }) => {
    const before = countOrders()
    await placeOrder(ui, { quantity: 3 })
    await expect(ui.status).toHaveText('Order confirmed')
    await expect(ui.subtotal).toHaveText('$60.00')
    await expect(ui.discount).toHaveText('$0.00')
    await expect(ui.total).toHaveText('$60.00')
    await expect(ui.storedOrder).toBeVisible()
    expect(countOrders()).toBe(before + 1)
  },
)

test(
  'checkout normalizes the coupon and opens the matching stored receipt',
  {
    tag: ['@P0', '@smoke', '@BR-02', '@BR-03'],
  },
  async ({ checkoutPage: ui, page, countOrders }) => {
    const before = countOrders()
    const [response] = await Promise.all([
      page.waitForResponse('/api/checkout'),
      placeOrder(ui, { quantity: 2, coupon: ' save10 ' }),
    ])
    await expect(ui.status).toHaveText('Order confirmed')
    await expect(ui.subtotal).toHaveText('$40.00')
    await expect(ui.discount).toHaveText('$4.00')
    await expect(ui.total).toHaveText('$36.00')
    await expect(ui.storedOrder).toBeVisible()

    expect(response.status()).toBe(201)
    expect(response.request().postDataJSON().coupon).toBe('SAVE10')
    const receipt = await response.json()
    expect(receipt).toMatchObject({
      approved: true,
      orderId: expect.any(String),
      subtotal: 4000,
      discount: 400,
      total: 3600,
    })
    const stored = await ui.openStoredOrder()
    await expect(stored).toHaveURL(`/api/orders/${receipt.orderId}`)
    expect(JSON.parse(await stored.locator('body').innerText())).toEqual(receipt)
    expect(countOrders()).toBe(before + 1)
  },
)

test(
  'decline after approval removes the previous link and creates no second order',
  {
    tag: ['@P0', '@smoke', '@BR-03', '@BR-04'],
  },
  async ({ checkoutPage: ui, countOrders }) => {
    const before = countOrders()
    await placeOrder(ui)
    await expect(ui.status).toHaveText('Order confirmed')
    await expect(ui.storedOrder).toBeVisible()
    expect(countOrders()).toBe(before + 1)

    await ui.payment.selectOption('decline')
    await expect(ui.storedOrder).toBeHidden()
    await ui.submit.click()
    await expect(ui.status).toHaveText('Payment declined')
    await expect(ui.storedOrder).toBeHidden()
    expect(countOrders()).toBe(before + 1)
  },
)
