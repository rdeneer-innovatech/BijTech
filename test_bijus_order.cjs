// Prompt: also do the automatic order and price calculation.
// Reason: verify charged lines include deposits and delivery shares add up exactly, including rounding.
const assert = require('node:assert/strict');
const { cents, lineSnapshot, allocateDelivery } = require('./electron/bijus-cart-utils.cjs');
assert.equal(lineSnapshot({ lines: [{ itemIndex: 2, amount: 5, amountWithCharges: 5.15 }] }, 2), 515);
assert.throws(() => lineSnapshot({ lines: [] }, 2), /priced|price/);
assert.throws(() => cents(null), /price/);
assert.deepEqual(allocateDelivery([
  { customer: 'a', cents: 515 }, { customer: 'a', cents: 250 },
  { customer: 'b', cents: 700 }, { customer: 'c', cents: 100 }
], 1), [
  { customer: 'a', itemCents: 765, deliveryCents: 34, totalCents: 799 },
  { customer: 'b', itemCents: 700, deliveryCents: 33, totalCents: 733 },
  { customer: 'c', itemCents: 100, deliveryCents: 33, totalCents: 133 }
]);
assert.deepEqual(allocateDelivery([], 0), []);

// Prompt: also do the automatic order and price calculation.
// Reason: exercise the complete runner with a server-priced merged line and reject an unknown choice before posting.
const fs = require('node:fs');
const vm = require('node:vm');
// Prompt: let the order system read options from issue detail/summary blocks.
// Reason: exercise the decoded issue data through the cart automation itself.
const { formatIssueBody } = require('./order-format.js');
const { ordersFromIssues } = require('./electron/orders.cjs');
const runner = fs.readFileSync(require('node:path').join(__dirname, 'electron/bijus-order-runner.js'), 'utf8');
async function runAutomation(items) {
  const logs = [];
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Amsterdam', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  const selectOption = { dataset: { id: '2', naam: 'Wit', alcoholic: '0' } };
  const select = { querySelectorAll: () => [selectOption] };
  const button = { dataset: { productid: '13', productnaam: 'Lunch', productcategorie: 'Warme broodjes', alcoholic: '0' } };
  const dish = { dataset: button.dataset };
  const deliveryDocument = { querySelectorAll: () => [{ value: today, disabled: false }] };
  const productDocument = {
    querySelector: () => button,
    querySelectorAll: selector => selector.startsWith('select') ? [select] : []
  };
  class FakeParser { parseFromString(text) { return text === 'delivery' ? deliveryDocument : productDocument; } }
  const element = () => ({ style: {}, append() {}, textContent: '' });
  const document = { createElement: element, body: { append() {} }, querySelectorAll: () => [dish] };
  const siteCart = { init() {}, applyPricedCart() {} };
  let posted = 0;
  const postedProducts = [];
  const empty = () => ({ products: [], lines: [], postcode: '6222', preparationDate: today.split('-').reverse().join('-'), deliveryCosts: 1, total: 1 });
  const fetch = async (url, options) => {
    if (url.startsWith('/order/delivery')) return { ok: true, text: async () => 'delivery' };
    if (url === '/cart/delivery') return { ok: true, json: async () => empty() };
    if (url === '/cart/translation') return { ok: true, json: async () => ({}) };
    if (url.startsWith('/order/product')) return { ok: true, text: async () => 'product' };
    if (url === '/cart/products') {
      posted++;
      const product = JSON.parse(options.body.get('product'));
      postedProducts.push(product);
      return { ok: true, json: async () => ({ products: [{ ...product, itemIndex: 0, aantal: posted }],
        lines: [{ itemIndex: 0, amountWithCharges: posted * 5.15 }], deliveryCosts: 1, total: posted * 5.15 + 1 }) };
    }
    throw new Error('Unexpected request: ' + url);
  };
  const context = { document, DOMParser: FakeParser, fetch, URLSearchParams, Intl, Date, console,
    window: { bijusCartUtils: { cents, lineSnapshot, allocateDelivery }, vreterijCart: siteCart,
      translation: { init() {} }, techkesOrder: { progress: update => logs.push(update) },
      techkesOrderData: { orders: items, address: '6222 AB', account: null } } };
  await vm.runInNewContext(runner, context);
  return { posted, postedProducts, logs };
}

(async () => {
  // Prompt: let the order system read options from issue detail/summary blocks.
  // Reason: confirm both the new format and an existing plain-text issue add the requested option.
  const success = await runAutomation(ordersFromIssues([
    { title: 'a', body: formatIssueBody(['Warme broodjes\\Lunch\\Wit']) },
    { title: 'b', body: 'Warme broodjes\\Lunch\\Wit' }
  ]));
  assert.equal(success.posted, 2);
  assert(success.postedProducts.every(product => product.opties[0].naam === 'Wit'));
  assert(success.logs.some(line => line.detail.includes('a: EUR 5.15 items + EUR 0.50 delivery = EUR 5.65')));
  assert(success.logs.some(line => line.detail.includes('b: EUR 5.15 items + EUR 0.50 delivery = EUR 5.65')));
  const failure = await runAutomation([{ customer: 'a', items: ['Warme broodjes\\Lunch\\Onbekend'] }]);
  assert.equal(failure.posted, 0);
  assert(failure.logs.some(line => line.type === 'failed'));
})().catch(error => { console.error(error); process.exitCode = 1; });
