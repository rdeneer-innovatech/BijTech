// Prompt: put choices in issue detail/summary blocks and let the order system read them.
// Reason: verify round trips, special characters, old issues and malformed blocks before cart automation runs.
const assert = require('node:assert/strict');
const { formatIssueBody, parseIssueBody } = require('./order-format.js');
const { ordersFromIssues } = require('./electron/orders.cjs');

const items = [
  'Warme broodjes\\Broodje & kaas\\Wit <groot>\\Zonder "saus"',
  "Zoetigheden\\Croissant met aardbeienjam",
  'Warme broodjes\\Broodje & kaas\\Wit <groot>\\Zonder "saus"'
];
const body = formatIssueBody(items);
assert.equal((body.match(/<details>/g) || []).length, 3);
assert.match(body, /<summary>Warme broodjes\\Broodje &amp; kaas<\/summary>/);
assert.match(body, /<li>Wit &lt;groot&gt;<\/li>/);
assert.deepEqual(parseIssueBody(body), items);
assert.deepEqual(parseIssueBody('Koude broodjes\\Lunch\\Wit\n' + body),
  ['Koude broodjes\\Lunch\\Wit', ...items]);
assert.deepEqual(parseIssueBody('<details open>\n<summary>A\\B</summary>\n\n- Wit\n- Extra &amp; saus\n</details>'),
  ['A\\B\\Wit\\Extra & saus']);
assert.deepEqual(ordersFromIssues([
  { number: 42, title: 'one@example.com', body },
  { title: 'two@example.com', body: 'Drinken\\Water' },
  { title: 'PR', body, pull_request: {} }
]), [{ customer: 'one@example.com', items }, { customer: 'two@example.com', items: ['Drinken\\Water'] }]);
assert.throws(() => ordersFromIssues([{ number: 7, body: '<details><summary>A\\B</summary>' }]), /#7.*details/i);
assert.throws(() => parseIssueBody('<details><summary>A\\B</summary><ul><li>Wit</li>unexpected</ul></details>'), /invalid/i);
assert.throws(() => formatIssueBody(['Invalid']), /category and product/);
