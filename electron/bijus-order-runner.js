// Prompt: also do the automatic order and price calculation.
// Reason: add the submitted Bij Us products and choices, and use the restaurant's priced cart for customer totals.
(async ({ orders, account, address, remark }) => {
  const { cents, lineSnapshot, allocateDelivery } = window.bijusCartUtils;
  const panel = document.createElement('aside');
  Object.assign(panel.style, { position: 'fixed', zIndex: '2147483647', right: '12px', top: '12px',
    width: '340px', maxHeight: '80vh', overflow: 'auto', background: '#fff', color: '#111',
    padding: '16px', border: '2px solid #222', boxShadow: '0 3px 12px #0006', fontSize: '14px' });
  const heading = document.createElement('strong');
  heading.textContent = 'BijTech automatic order';
  const log = document.createElement('div');
  panel.append(heading, log);
  document.body.append(panel);
  const report = (type, detail) => {
    const row = document.createElement('p'); row.textContent = detail; log.append(row);
    window.techkesOrder.progress({ type, detail });
  };
  const norm = value => String(value || '').trim().replace(/\s+/g, ' ').toLocaleLowerCase('nl');
  const euro = value => `EUR ${(value / 100).toFixed(2)}`;
  const parse = value => new DOMParser().parseFromString(value, 'text/html');
  const request = async (url, data) => {
    const options = { credentials: 'same-origin', headers: { 'X-Requested-With': 'XMLHttpRequest' } };
    if (data) { options.method = 'POST'; options.body = new URLSearchParams(data); }
    const response = await fetch(url, options);
    if (!response.ok) throw new Error(`Bij Us request failed (HTTP ${response.status}).`);
    return response;
  };
  const productFor = (category, name) => {
    const matches = [...document.querySelectorAll('.dish[data-productid]')].filter(node =>
      norm(node.dataset.productcategorie) === norm(category) && norm(node.dataset.productnaam) === norm(name));
    const ids = [...new Set(matches.map(node => node.dataset.productid))];
    if (ids.length !== 1) throw new Error(`Cannot uniquely find ${category} / ${name} on Bij Us.`);
    return matches[0];
  };
  const readOptions = (doc, requested) => {
    const remaining = requested.map(name => ({ name, used: false }));
    const chosen = [];
    const take = node => {
      const match = remaining.find(item => !item.used && norm(item.name) === norm(node.dataset.naam));
      if (!match) return false;
      match.used = true;
      chosen.push({ id: node.dataset.id, naam: node.dataset.naam,
        alcoholic: node.dataset.alcoholic || '0', groupId: node.dataset.group || null });
      return true;
    };
    for (const select of doc.querySelectorAll('select.vreterijSelectOptie')) {
      const matching = [...select.querySelectorAll('option.vreterijOptie[data-id][data-naam]')]
        .filter(option => remaining.some(item => !item.used && norm(item.name) === norm(option.dataset.naam)));
      if (matching.length !== 1) throw new Error('A required product choice is missing or ambiguous.');
      take(matching[0]);
    }
    const counts = new Map();
    for (const box of doc.querySelectorAll('input[type="checkbox"].vreterijOptie[data-id][data-naam]')) {
      if (take(box)) {
        const key = box.dataset.group || '';
        const count = (counts.get(key) || 0) + 1;
        counts.set(key, count);
        const max = Number(box.dataset.max);
        if (max > 0 && count > max) throw new Error('The requested choices exceed the restaurant\'s allowed maximum.');
      }
    }
    const missing = remaining.filter(item => !item.used).map(item => item.name);
    if (missing.length) throw new Error(`Choices not found: ${missing.join(', ')}.`);
    return chosen;
  };
  const optionKey = options => (options || []).map(option => `${option.id}:${option.groupId || ''}`).sort().join('|');
  const matchingLines = (cart, product) => (cart.products || []).filter(line =>
    String(line.id) === String(product.id) && optionKey(line.opties) === optionKey(product.opties));
  const snapshot = (cart, product) => {
    const matches = matchingLines(cart, product);
    return { quantity: matches.reduce((sum, line) => sum + Number(line.aantal), 0),
      amount: matches.reduce((sum, line) => sum + lineSnapshot(cart, line.itemIndex), 0) };
  };
  const totalQuantity = cart => (cart.products || []).reduce((sum, line) => sum + Number(line.aantal), 0);
  const priced = [];
  let cart;
  let failures = 0;
  try {
    // Prompt: also do the automatic order and price calculation.
    // Reason: prefer a full Dutch postcode so a four-digit house number cannot select the wrong delivery area.
    const addressText = String(address || '').trim();
    const postcode = addressText.match(/\b(\d{4})\s*[a-z]{2}\b/i)?.[1] || addressText.match(/^\d{4}$/)?.[0];
    if (!postcode) throw new Error('Add a delivery address containing a postcode to OrderAccount.txt.');
    const allItems = orders.flatMap(order => order.items.map(item => ({ customer: order.customer, item })));
    if (!allItems.length) throw new Error('There are no order items.');
    const firstSteps = allItems[0].item.split('\\').map(s => s.trim()).filter(Boolean);
    const first = productFor(firstSteps[0], firstSteps[1]);
    const deliveryForm = parse(await (await request(`/order/delivery-or-pickup/${encodeURIComponent(first.dataset.productid)}`)).text());
    const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Amsterdam', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
    const todayOption = [...deliveryForm.querySelectorAll('#preorderdateselect option')].find(option => option.value === today && !option.disabled);
    if (!todayOption) throw new Error('Delivery for today is unavailable; select a date and enter the orders manually.');
    cart = await (await request('/cart/delivery', { mijnpc: postcode, preorderDate: today, productId: first.dataset.productid })).json();
    // Prompt: also do the automatic order and price calculation.
    // Reason: avoid silently selecting a different delivery date or adding on top of an existing cart.
    const expectedDate = today.split('-').reverse().join('-');
    if (String(cart.postcode) !== postcode || cart.preparationDate !== expectedDate || cart.open === false || totalQuantity(cart) !== 0) {
      throw new Error('Could not establish an empty delivery cart for the configured postcode.');
    }
    if (!window.vreterijCart || !window.translation) throw new Error('The Bij Us cart did not load.');
    const translations = await (await request('/cart/translation', {})).json();
    window.translation.init(translations);
    // Prompt: click Bestellen automatically and fill the checkout from OrderAccount.txt.
    // Reason: Bij Us attaches the checkout button handlers after every cart redraw.
    if (!window.designCheckOut?.initUpsellHandlers || !window.designCheckOut?.activateStickyCheckout) {
      throw new Error('The Bij Us checkout controls did not load.');
    }
    window.vreterijCart.init({ ...cart, cartElement: '#winkelwagen', mobileCartElement: '#mobiele-winkelwagen',
      mobileCartBarElement: '#balk-mobiel .open-vreterij-cart',
      performAfterDraw: [window.designCheckOut.activateStickyCheckout, window.designCheckOut.initUpsellHandlers] });
    report('ready', `Delivery cart ready for postcode ${postcode}, ${today}.`);
    for (const { customer, item } of allItems) {
      try {
        const steps = item.split('\\').map(s => s.trim()).filter(Boolean);
        if (steps.length < 2) throw new Error('Order needs a category and product.');
        const node = productFor(steps[0], steps[1]);
        const modal = parse(await (await request(`/order/product/add/${encodeURIComponent(node.dataset.productid)}`)).text());
        const button = modal.querySelector('.vreterijVoegToe[data-productid]');
        if (!button || button.dataset.productid !== node.dataset.productid) throw new Error('The product form could not be verified.');
        const product = { id: button.dataset.productid, naam: button.dataset.productnaam,
          aantal: 1, opties: readOptions(modal, steps.slice(2)), categorie: button.dataset.productcategorie,
          alcoholic: button.dataset.alcoholic || '0', remark: '' };
        const before = snapshot(cart, product);
        const previousQuantity = totalQuantity(cart);
        // Prompt: automatically order and calculate prices.
        // Reason: the site returns the server-priced cart for each addition, including option charges and deposits.
        const response = await request('/cart/products', { product: JSON.stringify(product) });
        const updated = await response.json();
        cart = updated;
        window.vreterijCart.applyPricedCart(cart);
        const after = snapshot(cart, product);
        if (after.quantity !== before.quantity + 1 || totalQuantity(updated) !== previousQuantity + 1) {
          throw new Error('The cart did not confirm exactly one matching item; inspect the cart before continuing.');
        }
        const price = after.amount - before.amount;
        if (price < 0) throw new Error('The cart returned an unexpected negative item price.');
        // Prompt: create a mailto, ask to copy the HTML report, and open it in the default browser.
        // Reason: retain the confirmed item description with its server price for the report.
        priced.push({ customer, item, cents: price });
        report('added', `${customer}: ${item} — ${euro(price)}`);
      } catch (error) {
        failures += 1;
        report('failed', `${customer}: ${item}: ${error.message}`);
        // A failed request or an unconfirmed addition may still have changed the cart.
        // Stop to avoid duplicate or incorrectly attributed items.
        break;
      }
    }
    if (cart && priced.length) {
      const delivery = cents(cart.deliveryCosts);
      // Prompt: create a mailto, ask to copy the HTML report, and open it in the default browser.
      // Reason: share the same calculated totals with the separate report.
      const totals = allocateDelivery(priced, cart.deliveryCosts);
      for (const total of totals) {
        report('total', `${total.customer}: ${euro(total.itemCents)} items + ${euro(total.deliveryCents)} delivery = ${euro(total.totalCents)}${failures ? ' (partial order)' : ''}.`);
      }
      report('cart', `Restaurant cart total: ${euro(cents(cart.total))}; delivery: ${euro(delivery)}. Check the cart for discounts and other shared fees.`);
      if (account) report('account', `Payment method: ${account.paymentMethod}; transfer to ${account.accountHolder}, ${account.iban}.`);
      // Prompt: create a mailto, ask to copy the HTML report, and open it in the default browser.
      // Reason: prepare the independent report even when only part of the order was confirmed.
      await window.techkesOrder.report({ lines: priced, totals, cartTotal: cents(cart.total), delivery,
        partial: Boolean(failures) }).catch(error => report('failed', `Could not create order report: ${error.message}`));
    }
    // Prompt: click Bestellen automatically and fill the checkout from OrderAccount.txt.
    // Reason: proceed only after every requested item was confirmed and the site enables checkout.
    if (!failures) {
      // Prompt: click Bestellen automatically and fill the checkout from OrderAccount.txt.
      // Reason: the site's asynchronous cookie check redraws and temporarily disables the button.
      for (let attempt = 0; window.vreterijCart.isCheckingCookies && attempt < 50; attempt++) {
        await new Promise(resolve => setTimeout(resolve, 100));
      }
      const checkout = document.querySelector('#order-cart');
      if (!checkout || checkout.disabled) {
        report('failed', 'Checkout is unavailable or the minimum order amount has not been reached. Review the cart.');
      } else {
        report('done', 'Items added. Opening checkout; review all details before submitting.');
        checkout.click();
      }
    } else report('done', 'Stopped on an unconfirmed item. Review the cart and complete the remaining orders manually.');
  } catch (error) {
    report('failed', `Automatic order stopped: ${error.message}`);
  }
})(window.techkesOrderData);
