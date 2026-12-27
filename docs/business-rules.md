# Checkout acceptance criteria

- BR-01 A notebook costs USD 20.00. Accept integer quantities from 1 through 5 inclusive.
- BR-02 SAVE10 reduces the subtotal by exactly 10% once. No coupon means full price. Reject other non-empty codes. No tax or shipping applies.
- BR-03 An approved payment creates one retrievable order per successful submission.
- BR-04 A declined payment never creates an order or returns an order ID.
- BR-05 Invalid inputs cannot create an order.
