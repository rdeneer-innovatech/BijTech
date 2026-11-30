// Prompt: let order choices be part of a detail/summary block in the issue and let the order system read it.
// Reason: share one format between the website and desktop app while retaining existing plain-text orders.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.OrderFormat = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const encode = text => String(text).replace(/[&<>"'\r\n]/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '\r': '&#13;', '\n': '&#10;'
  })[char]);
  const decode = text => String(text).replace(/&(?:amp|lt|gt|quot|apos|#39|#\d+|#x[\da-f]+);/gi, entity => {
    const names = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&apos;': "'", '&#39;': "'" };
    const named = names[entity.toLowerCase()];
    if (named !== undefined) return named;
    const hex = /^&#x/i.test(entity);
    const value = parseInt(entity.slice(hex ? 3 : 2, -1), hex ? 16 : 10);
    return Number.isInteger(value) && value > 0 && value <= 0x10ffff && !(value >= 0xd800 && value <= 0xdfff)
      ? String.fromCodePoint(value) : entity;
  });

  function formatIssueBody(items) {
    return items.map(item => {
      const steps = String(item).split('\\').map(part => part.trim());
      if (steps.length < 2 || steps.some(part => !part)) throw new Error('Each order needs a category and product.');
      const summary = encode(steps.slice(0, 2).join('\\'));
      const choices = steps.slice(2).map(option => `<li>${encode(option)}</li>`).join('\n');
      return `<details>\n<summary>${summary}</summary>\n${choices ? `\n<ul>\n${choices}\n</ul>\n` : ''}</details>`;
    }).join('\n\n');
  }

  function parseIssueBody(body) {
    const text = String(body || '');
    const items = [];
    const plain = segment => {
      if (/<\/?(?:details|summary)\b/i.test(segment)) throw new Error('Incomplete order details block.');
      items.push(...segment.split(/\r?\n/).map(line => line.trim()).filter(Boolean));
    };
    const blocks = /<details(?:\s[^>]*)?>\s*([\s\S]*?)<\/details\s*>/gi;
    let previous = 0;
    for (const match of text.matchAll(blocks)) {
      plain(text.slice(previous, match.index));
      const summary = match[1].match(/^\s*<summary(?:\s[^>]*)?>([\s\S]*?)<\/summary\s*>/i);
      if (!summary || /<[^>]*>/.test(summary[1])) throw new Error('Order details need a plain-text summary.');
      const path = decode(summary[1]).trim();
      if (path.split('\\').length !== 2 || path.split('\\').some(part => !part.trim())) {
        throw new Error('Order details summary needs a category and product.');
      }
      const content = match[1].slice(summary[0].length).trim();
      let choices = [];
      if (content) {
        const list = content.match(/^<ul\s*>([\s\S]*?)<\/ul\s*>$/i);
        if (list) {
          const entries = [...list[1].matchAll(/<li\s*>([\s\S]*?)<\/li\s*>/gi)];
          if (!entries.length || list[1].replace(/<li\s*>[\s\S]*?<\/li\s*>/gi, '').trim() ||
              entries.some(entry => /<[^>]*>/.test(entry[1]))) throw new Error('Invalid choices in order details.');
          choices = entries.map(entry => decode(entry[1]).trim());
        } else {
          const lines = content.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
          if (lines.some(line => !/^[-*] +/.test(line) || /<[^>]*>/.test(line))) throw new Error('Invalid choices in order details.');
          choices = lines.map(line => decode(line.replace(/^[-*] +/, '')).trim());
        }
        if (choices.some(choice => !choice || choice.includes('\\'))) throw new Error('Invalid choice in order details.');
      }
      items.push([path, ...choices].join('\\'));
      previous = match.index + match[0].length;
    }
    plain(text.slice(previous));
    return items;
  }
  return { formatIssueBody, parseIssueBody };
});
