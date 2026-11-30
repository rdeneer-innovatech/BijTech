// Prompt: let order choices be part of a detail/summary block in the issue and let the order system read it.
// Reason: decode the same issue format as the website, including existing plain-text orders.
const { parseIssueBody } = require('../order-format.js');
function ordersFromIssues(issues) {
  const orders = [];
  for (const issue of issues) {
    if (issue.pull_request || !issue.body) continue;
    let items;
    try { items = parseIssueBody(issue.body); }
    catch (error) { throw new Error(`Cannot read order ${issue.number ? '#' + issue.number : issue.title || '(untitled)'}: ${error.message}`); }
    if (items.length) orders.push({ customer: String(issue.title || 'Unknown customer'), items });
  }
  return orders;
}

async function fetchOpenIssues(repository, token, request = fetch) {
  const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'Techkes-order-app' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const all = [];
  for (let page = 1; ; page += 1) {
    const response = await request(`https://api.github.com/repos/${repository}/issues?state=open&per_page=100&page=${page}`, { headers });
    if (!response.ok) throw new Error(`GitHub could not load orders (${response.status}). Set GITHUB_TOKEN for a private repository.`);
    const issues = await response.json();
    if (!Array.isArray(issues)) throw new Error('GitHub returned an unexpected order list.');
    all.push(...issues);
    if (issues.length < 100) return ordersFromIssues(all);
  }
}

module.exports = { fetchOpenIssues, ordersFromIssues };
