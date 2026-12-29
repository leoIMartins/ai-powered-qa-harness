import type { APIRequestContext } from '@playwright/test'
import type { CheckoutRequest } from '../factories/checkout.factory.ts'

export function checkoutApi(request: APIRequestContext) {
  return {
    submit: (data: CheckoutRequest) => request.post('/api/checkout', { data }),
    getOrder: (id: string) => request.get(`/api/orders/${encodeURIComponent(id)}`),
  }
}
