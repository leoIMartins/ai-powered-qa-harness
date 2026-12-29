import { buildCheckout } from '../factories/checkout.factory.ts'
import { test, expect } from '../fixtures/test.ts'

test.describe('HTTP contract', { tag: '@P2' }, () => {
  test('health endpoint reports readiness', async ({ request }) => {
    const response = await request.get('/health')
    expect(response.status()).toBe(200)
    expect(response.headers()['content-type']).toMatch(/^application\/json\b/i)
    expect(await response.json()).toMatchObject({ status: 'ok' })
  })

  test('catalog lists the notebook and normal mode', { tag: '@BR-01' }, async ({ request }) => {
    const response = await request.get('/api/catalog')
    expect(response.status()).toBe(200)
    expect(await response.json()).toMatchObject({
      product: { name: 'Field notebook', price: 2000 },
      scenarios: expect.arrayContaining(['normal']),
    })
  })

  test('unknown order returns 404', async ({ checkout, countOrders }) => {
    const before = countOrders()
    const response = await checkout.getOrder('00000000-0000-4000-8000-000000000000')
    expect(response.status()).toBe(404)
    expect(await response.json()).toMatchObject({ error: expect.any(String) })
    expect(countOrders()).toBe(before)
  })

  const validBody = JSON.stringify(buildCheckout())
  for (const [title, data, contentType, status] of [
    ['malformed JSON', '{', 'application/json', 400],
    ['oversized JSON', validBody.padEnd(4097), 'application/json', 413],
    ['unsupported media type', validBody, 'text/plain', 415],
  ] as const) {
    test(title, { tag: '@BR-05' }, async ({ request, countOrders }) => {
      const before = countOrders()
      const response = await request.post('/api/checkout', {
        data,
        headers: { 'Content-Type': contentType },
      })
      expect(response.status()).toBe(status)
      expect(await response.json()).toMatchObject({ error: expect.any(String) })
      expect(countOrders()).toBe(before)
    })
  }
})
