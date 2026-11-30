const fs = require('node:fs');
const labelled = (lines, label) => 
{
  const prefix = label.toLocaleLowerCase() + ':';
  const line = lines.find(entry => entry.toLocaleLowerCase().startsWith(prefix));
  return line ? line.slice(prefix.length).trim() : '';
};

function loadOrderAccount(filePath) 
{
  if (!fs.existsSync(filePath)) return null;
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/)
    .map(line => line.trim()).filter(line => line && !line.startsWith('#'));
  if (lines.length < 2) throw new Error('OrderAccount.txt needs an IBAN and account-holder name.');
  const iban = lines[0].replace(/\s/g, '').toUpperCase();
  if (!/^[A-Z]{2}[0-9A-Z]{13,32}$/.test(iban)) throw new Error('OrderAccount.txt contains an invalid IBAN.');
  // Prompt: enter the address and order details from OrderAccount.txt at checkout.
  // Reason: checkout requires contact details separate from the payment account holder.
  return { iban, accountHolder: lines[1], paymentMethod: lines[2] || 'iDEAL',
    address: labelled(lines, 'adres') || labelled(lines, 'address'),
    remark: labelled(lines, 'opmerking'),
    ...(labelled(lines, 'voornaam') ? { firstName: labelled(lines, 'voornaam') } : {}),
    ...(labelled(lines, 'achternaam') ? { lastName: labelled(lines, 'achternaam') } : {}),
    ...(labelled(lines, 'telefoon') ? { phone: labelled(lines, 'telefoon') } : {}),
    ...(labelled(lines, 'email') ? { email: labelled(lines, 'email') } : {}),
    ...(labelled(lines, 'bedrijf') ? { company: labelled(lines, 'bedrijf') } : {}) };
}

function sepaQrPayload(account, amount, reference = 'Lunch') 
{
  // Prompt: the report is missing QR codes for payments.
  // Reason: the payment description belongs in EPC's unstructured remittance field, after the structured reference field.
  return ['BCD', '002', '1', 'SCT', '', account.accountHolder, account.iban, `EUR${Number(amount).toFixed(2)}`, '', '', reference.slice(0, 140)].join('\n');
}

module.exports = { loadOrderAccount, sepaQrPayload };
