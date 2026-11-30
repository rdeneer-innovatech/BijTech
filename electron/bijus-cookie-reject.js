// Prompt: also auto click the cookie reject.
// Reason: decline optional tracking cookies as soon as the Bij Us banner appears.
(() => {
  const banner = document.querySelector('#cookieBanner');
  const reject = banner?.querySelector('#btnDeny');
  if (!banner || !reject) return;
  let observer;
  let timeout;
  const rejectWhenShown = () => {
    if (window.getComputedStyle(banner).display === 'none') return;
    observer?.disconnect();
    clearTimeout(timeout);
    reject.click();
  };
  observer = new MutationObserver(rejectWhenShown);
  observer.observe(banner, { attributes: true, attributeFilter: ['style', 'class'] });
  timeout = setTimeout(() => observer.disconnect(), 30000);
  rejectWhenShown();
})();
