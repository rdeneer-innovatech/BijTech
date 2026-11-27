// Prompt: also do the automatic order and price calculation.
// Reason: use the restaurant's confirmed, charged line amounts and split delivery exactly in cents.
function cents(value) {
  if (value == null || value === '') throw new Error('The restaurant did not return a price.');
  const number = Number(value);
  if (!Number.isFinite(number)) throw new Error('The restaurant returned an invalid price.');
  return Math.round(number * 100);
}

function lineSnapshot(cart, itemIndex) {
  const line = Object.values(cart.lines || {}).find(entry => String(entry.itemIndex) === String(itemIndex));
  if (!line || line.amountWithCharges == null) throw new Error('The restaurant did not return a charged line price.');
  return cents(line.amountWithCharges);
}

function allocateDelivery(lines, delivery) {
  const sums = new Map();
  for (const line of lines) sums.set(line.customer, (sums.get(line.customer) || 0) + line.cents);
  const fee = cents(delivery);
  if (fee < 0) throw new Error('The restaurant returned a negative delivery charge.');
  const count = sums.size;
  return [...sums].map(([customer, amount], index) => {
    const share = Math.floor(fee / count) + (index < fee % count ? 1 : 0);
    return { customer, itemCents: amount, deliveryCents: share, totalCents: amount + share };
  });
}

// Prompt: also do the automatic order and price calculation.
// Reason: share the exact same calculations between the browser runner and unit tests.
if (typeof module !== 'undefined') module.exports = { cents, lineSnapshot, allocateDelivery };
else window.bijusCartUtils = { cents, lineSnapshot, allocateDelivery };
