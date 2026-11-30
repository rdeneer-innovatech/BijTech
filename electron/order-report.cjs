// Prompt: create a mailto, ask to copy the HTML report, and open the report in the default browser.
// Reason: provide a separate, shareable summary of the confirmed restaurant cart.
const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[c]);
const money = value => `EUR ${(value / 100).toFixed(2)}`;
// Prompt: the HTML report is missing QR codes and the reference report layout.
// Reason: generate a local payment code for each customer's exact total.
const { qrPng } = require('./qr-png.cjs');
const { sepaQrPayload } = require('./order-account.cjs');

function createReport({ lines, totals, cartTotal, delivery, partial, account }) {
  if (!Array.isArray(lines) || !lines.length || !Array.isArray(totals) ||
      lines.length > 2000 || totals.length > 2000 ||
      !Number.isSafeInteger(cartTotal) || !Number.isSafeInteger(delivery) || cartTotal < 0 || delivery < 0 ||
      lines.some(line => typeof line.customer !== 'string' || typeof line.item !== 'string' ||
        line.customer.length > 500 || line.item.length > 2000 || !Number.isSafeInteger(line.cents) || line.cents < 0) ||
      totals.some(total => typeof total.customer !== 'string' || total.customer.length > 500 ||
        ![total.itemCents, total.deliveryCents, total.totalCents].every(Number.isSafeInteger))) {
    throw new Error('Invalid order report data.');
  }
  const recipients = [...new Set(totals.map(total => total.customer.trim()).filter(value =>
    /^[A-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(value)))];
  const mailto = `mailto:${recipients.map(encodeURIComponent).join(',')}?subject=${encodeURIComponent('Bij Us order report')}`;
  const warning = partial ? 'Partial order: some items were not confirmed. Review the cart.' : 'Review the cart before placing the order.';
  const payment = account?.iban && account?.accountHolder
    ? `Payment: ${account.accountHolder} — ${account.iban}` : '';
  const text = ['Bij Us order report', warning, ...lines.map(line => `${line.customer}: ${line.item} — ${money(line.cents)}`),
    ...totals.map(total => `${total.customer}: items ${money(total.itemCents)} + delivery ${money(total.deliveryCents)} = ${money(total.totalCents)}`),
    `Restaurant cart: ${money(cartTotal)}; delivery: ${money(delivery)}.`, payment,
    'Totals may differ from the cart because of discounts or other shared fees.'].filter(Boolean).join('\n');
  // Prompt: the report creation should be in MainForm.cs.
  // Reason: match OrderManager's grouped Name / Order / Price table and per-person QR layout.
  const border = 'border:1px solid #ccc;padding:8px;';
  const rows = totals.map(total => {
    const items = lines.filter(line => line.customer === total.customer);
    if (!items.length) return '';
    const name = total.customer.includes('@') ? total.customer.split('@')[0] : total.customer;
    let image = '';
    if (account?.iban && account?.accountHolder && total.totalCents > 0) {
      const payload = sepaQrPayload(account, total.totalCents / 100);
      image = `<img width="200" alt="Payment QR code for ${escapeHtml(total.customer)}" style="width:200px;height:auto;border:1px solid #ccc" src="data:image/png;base64,${qrPng(payload).toString('base64')}">`;
    }
    return items.map((line, index) => `<tr>${index === 0 ? `<td rowspan="${items.length}" style="${border}text-align:center;vertical-align:middle">${escapeHtml(name)}</td>` : ''}<td style="${border}word-wrap:break-word">${escapeHtml(line.item)}</td>${index === 0 ? `<td rowspan="${items.length}" style="${border}text-align:center;vertical-align:top"><div style="font-size:14px;font-weight:bold;margin-bottom:8px">${money(total.totalCents)}</div>${image}<div style="font-size:12px;color:#666;margin-top:8px">Includes shared delivery (${money(total.deliveryCents)})</div></td>` : ''}</tr>`).join('');
  }).join('');
  // Prompt: the report creation should be in MainForm.cs.
  // Reason: put payment information above the table and show the sum of customer totals below it.
  const paymentDetails = payment ? `Recipient: ${escapeHtml(account.accountHolder)}<br>Bank number: ${escapeHtml(account.iban)}` : 'Payment QR codes unavailable: configure the account holder and IBAN in OrderAccount.txt.';
  const totalAmount = totals.reduce((sum, total) => sum + total.totalCents, 0);
  const content = `<div style="font-family:Arial,sans-serif;width:100%;margin:0;padding:0"><div style="max-width:600px;margin:10px 30px;font-size:14px;color:#444"><strong>Payment Information</strong><br>${paymentDetails}</div><p>${escapeHtml(warning)}</p><div style="max-width:1000px;margin:0"><table style="border-collapse:collapse;width:100%;table-layout:fixed;font-family:Arial,sans-serif"><thead><tr><th style="${border}background:#f4f4f4;width:20%">Name</th><th style="${border}background:#f4f4f4;width:40%">Order</th><th style="${border}background:#f4f4f4;width:40%">Price</th></tr></thead><tbody>${rows}<tr><td colspan="2" style="${border}"><strong>Total</strong></td><td style="${border}text-align:center"><strong>${money(totalAmount)}</strong></td></tr></tbody></table></div><p>Restaurant cart: ${money(cartTotal)}; delivery: ${money(delivery)}. Totals may differ from the cart because of discounts or other shared fees.</p></div>`;
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Bij Us order report</title><style>body{font:16px system-ui,sans-serif;max-width:900px;margin:2rem auto;padding:0 1rem}table{border-collapse:collapse;width:100%}th,td{border:1px solid #ccc;padding:.5rem;text-align:left}</style></head><body>${content}<p><a href="${escapeHtml(mailto)}">Open email draft</a> (paste the copied report into the message)</p></body></html>`;
  return { html, clipboardHtml: content, text };
}
module.exports = { createReport };
