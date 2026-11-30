const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { ordersFromIssues } = require('./electron/orders.cjs');
const { itemPriceFromCart, totalsByCustomer } = require('./electron/order-pricing.cjs');
const { loadOrderAccount, sepaQrPayload } = require('./electron/order-account.cjs');
// Prompt: create a mailto, ask to copy the HTML report, and open it in the default browser.
// Reason: verify report contents, escaping, recipient selection and partial-order warnings.
const { createReport } = require('./electron/order-report.cjs');
const report = createReport({ lines: [{ customer: 'a@example.com', item: '<script>', cents: 515 }],
  totals: [{ customer: 'a@example.com', itemCents: 515, deliveryCents: 50, totalCents: 565 }],
  cartTotal: 565, delivery: 50, partial: true, account: { iban: 'NL00BANK0123456789', accountHolder: 'Test' } });
assert(report.html.includes('&lt;script&gt;'));
assert(!report.html.includes('<script>'));
assert(report.html.includes('mailto:a%40example.com'));
assert(report.html.includes('Partial order'));
assert(report.clipboardHtml.includes('EUR 5.65'));
// Prompt: the report creation should be in MainForm.cs.
// Reason: check that the report matches OrderManager's grouped table rather than separate summary cards.
const groupedReport = createReport({ lines: [{ customer: 'a@example.com', item: 'First', cents: 200 },
  { customer: 'a@example.com', item: 'Second', cents: 300 }],
  totals: [{ customer: 'a@example.com', itemCents: 500, deliveryCents: 50, totalCents: 550 }],
  cartTotal: 550, delivery: 50 });
assert(groupedReport.html.includes('Payment Information'));
assert(groupedReport.html.includes('rowspan="2"'));
assert(groupedReport.html.includes('Includes shared delivery (EUR 0.50)'));
assert(groupedReport.html.includes('First') && groupedReport.html.includes('Second'));
assert(groupedReport.html.includes('configure the account holder and IBAN'));
// Prompt: the report is missing QR codes and clipboard copying failed.
// Reason: confirm the embedded PNG decodes to the customer's EPC payment details.
const png = Buffer.from(report.html.match(/data:image\/png;base64,([A-Za-z0-9+/=]+)/)[1], 'base64');
assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
const size = png.readUInt32BE(16);
let pos = 8;
const imageChunks = [];
while (pos < png.length) {
  const length = png.readUInt32BE(pos), type = png.toString('ascii', pos + 4, pos + 8);
  if (type === 'IDAT') imageChunks.push(png.subarray(pos + 8, pos + 8 + length));
  pos += 12 + length;
}
const grayscale = require('node:zlib').inflateSync(Buffer.concat(imageChunks));
const rgba = new Uint8ClampedArray(size * size * 4);
for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
  const pixel = grayscale[y * (size + 1) + x + 1], index = (y * size + x) * 4;
  rgba[index] = rgba[index + 1] = rgba[index + 2] = pixel; rgba[index + 3] = 255;
}
const decoded = require('jsqr')(rgba, size, size);
assert(decoded);
assert.equal(decoded.data, sepaQrPayload({ iban: 'NL00BANK0123456789', accountHolder: 'Test' }, 5.65));
assert.throws(() => createReport({ lines: [], totals: [], cartTotal: 0, delivery: 0 }), /Invalid/);
const result = ordersFromIssues([
  { title: 'a@example.com', body: 'Lunch\\Wit\n\nDrink\\Water' },
  { title: 'PR', body: 'ignore', pull_request: {} },
  { title: 'Empty', body: '' }
]);
assert.deepEqual(result, [{ customer: 'a@example.com', items: ['Lunch\\Wit', 'Drink\\Water'] }]);
assert.equal(itemPriceFromCart(18.5, 3, 10), 5.5);
assert.deepEqual(totalsByCustomer([
  { customer: 'a@example.com', price: 5.5 }, { customer: 'b@example.com', price: 7 }
], 3), [
  { customer: 'a@example.com', itemTotal: 5.5, deliveryShare: 1.5, total: 7 },
  { customer: 'b@example.com', itemTotal: 7, deliveryShare: 1.5, total: 8.5 }
]);
assert.equal(sepaQrPayload({ iban: 'NL00BANK0123456789', accountHolder: 'Techkes' }, 12.5),
  'BCD\n002\n1\nSCT\n\nTechkes\nNL00BANK0123456789\nEUR12.50\n\n\nLunch');
const writeAccount = contents => {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'techkes-')), 'OrderAccount.txt');
  fs.writeFileSync(file, contents);
  return file;
};
assert.deepEqual(loadOrderAccount(writeAccount(
  'NL00BANK0123456789\nTechkes B.V.\niDEAL\nAdres: Keizersgracht 123, 1015 CJ Amsterdam\nOpmerking: Graag bij de balie afgeven\n'
)), { iban: 'NL00BANK0123456789', accountHolder: 'Techkes B.V.', paymentMethod: 'iDEAL',
  address: 'Keizersgracht 123, 1015 CJ Amsterdam', remark: 'Graag bij de balie afgeven' });
// Prompt: click Bestellen automatically and enter address and order details from OrderAccount.txt.
// Reason: contact information is optional for old files and available when configured.
assert.deepEqual(loadOrderAccount(writeAccount(
  'NL00BANK0123456789\nTechkes B.V.\niDEAL\nVoornaam: Jan\nAchternaam: Test\nTelefoon: 0612345678\nEmail: jan@example.com\n'
)), { iban: 'NL00BANK0123456789', accountHolder: 'Techkes B.V.', paymentMethod: 'iDEAL', address: '', remark: '',
  firstName: 'Jan', lastName: 'Test', phone: '0612345678', email: 'jan@example.com' });
// A comment line must not shift positions, and the labels are optional.
assert.deepEqual(loadOrderAccount(writeAccount(
  '# payment details\nNL00BANK0123456789\nTechkes B.V.\n\n# Adres: this comment is not the address\n'
)), { iban: 'NL00BANK0123456789', accountHolder: 'Techkes B.V.', paymentMethod: 'iDEAL',
  address: '', remark: '' });
// The English label is accepted, and an address with a trailing comment is not.
assert.equal(loadOrderAccount(writeAccount(
  'NL00BANK0123456789\nTechkes B.V.\nAddress: Keizersgracht 123\n')).address, 'Keizersgracht 123');
assert.throws(() => loadOrderAccount(writeAccount('NOTANIBAN\nTechkes B.V.\n')), /invalid IBAN/);
assert.equal(loadOrderAccount(path.join(os.tmpdir(), 'techkes-does-not-exist.txt')), null);
