import test from 'node:test'
import assert from 'node:assert/strict'
import { checkout } from './checkout.ts'

const cart = { quantity: 2, coupon: 'SAVE10', payment: 'approve', scenario: 'normal' }
test('10% off two notebooks, amounts in cents', () => {
  assert.deepEqual(checkout(cart), { subtotal: 4000, discount: 400, total: 3600, approved: true })
})
test('no coupon, full price', () => {
  assert.equal(checkout({ ...cart, coupon: '' })?.total, 4000)
})
test('declines are respected by default', () => {
  assert.equal(checkout({ ...cart, payment: 'decline' })?.approved, false)
})
test('invalid input is rejected', () => {
  for (const invalid of [
    { quantity: 0 },
    { quantity: 6 },
    { quantity: 1.2 },
    { coupon: 'FREE' },
    { payment: true },
    { scenario: 'x' },
  ])
    assert.equal(checkout({ ...cart, ...invalid }), null)
})
test('fault controls reproduce known defects without leaking into subsequent calls', () => {
  assert.equal(checkout({ ...cart, scenario: 'double-discount' })?.total, 3200)
  assert.equal(
    checkout({ ...cart, scenario: 'false-approval', payment: 'decline' })?.approved,
    true,
  )
  assert.equal(checkout(cart)?.total, 3600)
})
