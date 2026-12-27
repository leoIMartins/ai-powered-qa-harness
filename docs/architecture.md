# Architecture

One Node.js process serves static HTML, CSS and browser JavaScript from public/ and a JSON API from src/server.ts. This keeps the Windows development profile small. There is no separate frontend server, database service or bundler. A Docker container runs the same code.

The browser passes quantity, coupon and simulated payment to the server, which owns pricing. The pure function in src/checkout.ts validates inputs and calculates the outcome. Only successful orders are written to data/store.sqlite. A stored order is a receipt snapshot, not a live recalculation. Each submission is an independent attempt. No authentication, inventory management, personal data or real payment provider is involved.

## HTTP contract

- GET /health returns 200 with status ok.
- GET /api/catalog returns product and available simulation modes.
- POST /api/checkout accepts application/json. All four fields are required. Use an empty string for no coupon. The UI trims and uppercases coupon input.
- GET /api/orders/{orderId} returns the receipt or 404.

Example request:

```json
{"quantity":2,"coupon":"SAVE10","payment":"approve","scenario":"normal"}
```

Payment values are approve and decline. Scenario values are normal, double-discount and false-approval. A 201 response includes subtotal, discount and total in cents, approved=true and a UUID orderId. A 402 response has approved=false and orderId=null. Invalid input returns 400, oversized bodies 413 and unsupported media types 415.

## Future evaluation boundary

Keep scenario selection in the test driver. Mask the scenario selector and request field in evidence given to a future classifier. Keep the expected label outside its context. Give the classifier business rules and sanitized observations. This prevents reading the answer directly from a trace. The current unit tests verify the simulator, including fault injection. Future product tests must assert the business rules even when a defect is active.
