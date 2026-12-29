const byId = (id) => document.getElementById(id)
const form = document.querySelector('form')
const button = form.querySelector('button')
const money = (cents) => '$' + (cents / 100).toFixed(2)
const labels = {
  normal: 'Normal',
  'double-discount': 'Double discount',
  'false-approval': 'False approval',
}

function render(message, receipt, error = false) {
  byId('status').textContent = message
  byId('status').dataset.error = String(error)
  for (const field of ['subtotal', 'discount', 'total']) {
    byId(field).textContent = receipt ? money(receipt[field]) : '—'
  }
  byId('order').hidden = !receipt?.orderId
  if (receipt?.orderId) byId('order').href = '/api/orders/' + receipt.orderId
}

fetch('/api/catalog')
  .then((response) => response.json())
  .then(({ product, scenarios }) => {
    byId('product').textContent = product.name
    byId('price').textContent = money(product.price) + ' each'
    for (const mode of scenarios) form.elements.scenario.add(new Option(labels[mode], mode))
    button.disabled = false
  })
  .catch(() => render('Catalog unavailable. Reload to retry.', null, true))

form.oninput = () => render('Waiting for checkout')
form.onsubmit = async (event) => {
  event.preventDefault()
  const cart = Object.fromEntries(new FormData(form))
  cart.quantity = Number(cart.quantity)
  cart.coupon = cart.coupon.trim().toUpperCase()
  for (const field of form.elements) field.disabled = true
  render('Processing…')
  try {
    const response = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(cart),
    })
    const receipt = await response.json()
    if (receipt.error) render(receipt.error, null, true)
    else
      render(receipt.approved ? 'Order confirmed' : 'Payment declined', receipt, !receipt.approved)
  } catch {
    render('Service unavailable. Check the connection.', null, true)
  } finally {
    for (const field of form.elements) field.disabled = false
  }
}
