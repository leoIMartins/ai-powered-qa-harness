import type { Page } from '@playwright/test'

export class CheckoutPage {
  private readonly page: Page
  readonly product
  readonly price
  readonly quantity
  readonly invalidQuantity
  readonly coupon
  readonly payment
  readonly scenario
  readonly submit
  readonly status
  readonly subtotal
  readonly discount
  readonly total
  readonly storedOrder

  constructor(page: Page) {
    this.page = page
    this.product = page.getByRole('heading', { name: 'Field notebook' })
    this.price = page.locator('#price').filter({ visible: true })
    this.quantity = page.getByRole('spinbutton', { name: 'Quantity' })
    this.invalidQuantity = this.quantity.and(page.locator(':invalid'))
    this.coupon = page.getByLabel('Coupon')
    this.payment = page.getByRole('combobox', { name: 'Payment response' })
    this.scenario = page.getByRole('combobox', { name: 'Test scenario' })
    this.submit = page.getByRole('button', { name: 'Place order' })
    this.status = page.locator('#status').filter({ visible: true })
    this.subtotal = page.locator('#subtotal').filter({ visible: true })
    this.discount = page.locator('#discount').filter({ visible: true })
    this.total = page.locator('#total').filter({ visible: true })
    this.storedOrder = page.getByRole('link', { name: 'View stored order' })
  }

  async open() {
    await this.page.goto('/')
  }

  async openStoredOrder() {
    const [popup] = await Promise.all([this.page.waitForEvent('popup'), this.storedOrder.click()])
    return popup
  }
}
