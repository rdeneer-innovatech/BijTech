// Prompt: click Bestellen automatically and enter address and order details from OrderAccount.txt.
// Reason: populate the verified Bij Us checkout fields while leaving submission to the user.
(() => {
  const account = window.techkesCheckoutAccount || {};
  const report = detail => window.techkesOrder.progress({ type: 'checkout', detail });
  const form = document.querySelector('#order-form');
  if (!form) { report('Checkout form not found; enter your details manually.'); return; }
  const address = String(account.address || '').trim();
  const parsed = address.match(/^(.+?)\s+(\d+\s*[\w-]*)\s*,\s*(\d{4})\s*([a-z]{2})\s+(.+)$/i);
  const values = {
    firstname: account.firstName, lastname: account.lastName, companyname: account.company,
    street: parsed?.[1], streetnumber: parsed?.[2], 'postalcode-letters': parsed?.[4]?.toUpperCase(),
    city: parsed?.[5], 'phone-alt': account.phone, 'customer-email-alt': account.email, remark: account.remark
  };
  for (const [id, value] of Object.entries(values)) {
    const field = form.querySelector(`#${id}`);
    if (!field || !value) continue;
    field.value = value;
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.dispatchEvent(new Event('change', { bubbles: true }));
  }
  const payment = form.querySelector('#payment-method-select');
  if (payment && account.paymentMethod) {
    const wanted = account.paymentMethod.trim().toLowerCase();
    const option = [...payment.options].find(item => item.value.toLowerCase() === wanted);
    if (option) {
      payment.value = option.value;
      payment.dispatchEvent(new Event('change', { bubbles: true }));
      if (window.jQuery?.fn?.selectpicker) window.jQuery(payment).selectpicker('refresh');
    }
  }
  if (address && !parsed) report('Could not split the address; enter street, house number, postcode letters and city manually.');
  report('Checkout details filled where available. Check all required fields and submit the order yourself.');
})();
