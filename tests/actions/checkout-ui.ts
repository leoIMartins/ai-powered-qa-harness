import { buildCheckout, type CheckoutRequest } from '../factories/checkout.factory.ts'
import type { CheckoutPage } from '../pages/checkout-page.ts'

export async function placeOrder(ui: CheckoutPage, overrides: Partial<CheckoutRequest> = {}) {
  const cart = buildCheckout(overrides)
  await ui.quantity.fill(String(cart.quantity))
  await ui.coupon.fill(cart.coupon)
  await ui.payment.selectOption(cart.payment)
  await ui.scenario.selectOption(cart.scenario)
  await ui.submit.click()
}
