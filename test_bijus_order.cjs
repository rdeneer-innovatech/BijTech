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
// Prompt: also auto click the cookie reject.
// Reason: test both an already visible banner and one displayed asynchronously.
const cookieRunner = fs.readFileSync(require('node:path').join(__dirname, 'electron/bijus-cookie-reject.js'), 'utf8');
for (const initiallyVisible of [true, false]) {
  let visible = initiallyVisible;
  let clicks = 0;
  let onChange;
  let disconnected = false;
  const button = { click: () => { clicks++; } };
  const banner = { querySelector: selector => selector === '#btnDeny' ? button : null };
  const context = { document: { querySelector: () => banner },
    window: { getComputedStyle: () => ({ display: visible ? 'block' : 'none' }) },
    MutationObserver: class { constructor(callback) { onChange = callback; } observe() {} disconnect() { disconnected = true; } },
    setTimeout: () => 1, clearTimeout() {} };
  vm.runInNewContext(cookieRunner, context);
  if (!initiallyVisible) { assert.equal(clicks, 0); visible = true; onChange(); }
  assert.equal(clicks, 1);
  assert.equal(disconnected, true);
}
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
  // Prompt: click Bestellen automatically and enter address and order details from OrderAccount.txt.
  // Reason: verify checkout is clicked only after the cart is complete.
  let checkoutClicks = 0;
  const checkout = { disabled: false, click: () => { checkoutClicks++; } };
  const document = { createElement: element, body: { append() {} }, querySelectorAll: () => [dish],
    querySelector: selector => selector === '#order-cart' ? checkout : null };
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
      designCheckOut: { activateStickyCheckout() {}, initUpsellHandlers() {} },
      // Prompt: create a mailto, ask to copy the HTML report, and open it in the default browser.
      // Reason: simulate the independent report while exercising the cart runner.
      translation: { init() {} }, techkesOrder: { progress: update => logs.push(update), report: async () => {} },
      techkesOrderData: { orders: items, address: '6222 AB', account: null } } };
  await vm.runInNewContext(runner, context);
  return { posted, postedProducts, logs, checkoutClicks };
}

(async () => {
  // Prompt: let the order system read options from issue detail/summary blocks.
  // Reason: confirm both the new format and an existing plain-text issue add the requested option.
  const success = await runAutomation(ordersFromIssues([
    { title: 'a', body: formatIssueBody(['Warme broodjes\\Lunch\\Wit']) },
    { title: 'b', body: 'Warme broodjes\\Lunch\\Wit' }
  ]));
  assert.equal(success.posted, 2);
  // Prompt: click Bestellen automatically and enter address and order details from OrderAccount.txt.
  // Reason: an unconfirmed or partial order must never advance automatically.
  assert.equal(success.checkoutClicks, 1);
  assert(success.postedProducts.every(product => product.opties[0].naam === 'Wit'));
  assert(success.logs.some(line => line.detail.includes('a: EUR 5.15 items + EUR 0.50 delivery = EUR 5.65')));
  assert(success.logs.some(line => line.detail.includes('b: EUR 5.15 items + EUR 0.50 delivery = EUR 5.65')));
  const failure = await runAutomation([{ customer: 'a', items: ['Warme broodjes\\Lunch\\Onbekend'] }]);
  assert.equal(failure.posted, 0);
  assert.equal(failure.checkoutClicks, 0);
  assert(failure.logs.some(line => line.type === 'failed'));

  // Prompt: click Bestellen automatically and enter address and order details from OrderAccount.txt.
  // Reason: verify known checkout fields are populated without submitting the form.
  const fields = Object.fromEntries(['firstname', 'lastname', 'street', 'streetnumber', 'postalcode-letters',
    'city', 'phone-alt', 'customer-email-alt', 'remark'].map(id => [id, { value: '', dispatchEvent() {} }]));
  const payment = { options: [{ value: '' }, { value: 'iDeal' }], dispatchEvent() {} };
  const form = { querySelector: selector => selector === '#payment-method-select' ? payment : fields[selector.slice(1)] };
  const checkoutRunner = fs.readFileSync(require('node:path').join(__dirname, 'electron/bijus-checkout-runner.js'), 'utf8');
  vm.runInNewContext(checkoutRunner, { Event: class {}, document: { querySelector: () => form },
    window: { techkesOrder: { progress() {} }, techkesCheckoutAccount: { firstName: 'Jan', lastName: 'Test',
      address: 'Keizersgracht 123, 1015 CJ Amsterdam', phone: '0612345678', email: 'jan@example.com',
      remark: 'Bij de balie', paymentMethod: 'iDEAL' } } });
  assert.equal(fields.street.value, 'Keizersgracht');
  assert.equal(fields.streetnumber.value, '123');
  assert.equal(fields['postalcode-letters'].value, 'CJ');
  assert.equal(fields.city.value, 'Amsterdam');
  assert.equal(fields.remark.value, 'Bij de balie');
  assert.equal(payment.value, 'iDeal');
})().catch(error => { console.error(error); process.exitCode = 1; });
