import { test as base } from '@playwright/test'
import { DatabaseSync } from 'node:sqlite'
import { checkoutApi } from '../actions/checkout-api.ts'
import { CheckoutPage } from '../pages/checkout-page.ts'
import { withCheckoutServer, type CheckoutServer } from '../support/checkout-server.ts'

type Fixtures = {
  checkout: ReturnType<typeof checkoutApi>
  checkoutPage: CheckoutPage
  countOrders: () => number
}

export const test = base.extend<Fixtures, { server: CheckoutServer }>({
  server: [
    // eslint-disable-next-line no-empty-pattern -- Playwright requires destructuring even with no dependencies.
    async ({}, use, worker) => withCheckoutServer(4100 + worker.parallelIndex, use),
    { scope: 'worker' },
  ],
  baseURL: async ({ server }, use) => use(server.url),
  checkout: async ({ request }, use) => use(checkoutApi(request)),
  checkoutPage: async ({ page }, use) => {
    const checkoutPage = new CheckoutPage(page)
    await checkoutPage.open()
    await use(checkoutPage)
  },
  countOrders: async ({ server }, use) => {
    const db = new DatabaseSync(server.database, { readOnly: true })
    try {
      const count = db.prepare('SELECT COUNT(*) AS total FROM orders')
      await use(() => Number(count.get()?.total))
    } finally {
      db.close()
    }
  },
})

export { expect } from '@playwright/test'
