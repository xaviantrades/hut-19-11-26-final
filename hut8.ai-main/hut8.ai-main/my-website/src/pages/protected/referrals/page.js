import { referralMarkup } from './markup.js';
import { legacyPages } from '../../../data/page-registry.js';

export default {
  id: 'referrals', title: 'Invite & Earn — HUT 8 AI',
  styles: ['./src/pages/protected/referrals/style.css'],
  render() { return referralMarkup; },
  mount({ root, scope, legacyUrl, reportError }) {
    const { signal } = scope;
    const link = root.querySelector('#referral-link');
    const button = root.querySelector('#copy-btn');
    const ticker = root.querySelector('#earnings-ticker');
    if (!link || !button || !ticker) throw new Error('Referral page is missing required controls');
    root.querySelector('[data-action="back"]').addEventListener('click', () => {
      window.location.href = legacyUrl(legacyPages.ACCOUNT);
    }, { signal });
    button.addEventListener('click', async () => {
      try {
        link.select(); link.setSelectionRange(0, 99999);
        await navigator.clipboard.writeText(link.value);
        if (signal.aborted) return;
        const previous = button.textContent;
        button.textContent = 'COPIED!'; button.style.color = '#ffffff';
        const timeout = setTimeout(() => { button.textContent = previous; button.style.color = '#10b981'; }, 2000);
        scope.onDispose(() => clearTimeout(timeout));
      } catch (error) { reportError(error, { module: 'referrals', operation: 'copy link' }); window.alert('Could not copy the link. Please copy it manually.'); }
    }, { signal });
    root.querySelector('[data-action="share"]').addEventListener('click', async () => {
      if (!navigator.share) return window.alert('Web Share not supported on this browser. Please use the COPY button instead.');
      try { await navigator.share({ title: 'Join my AI Trading Team', text: 'Register using my link to start earning daily returns!', url: link.value }); }
      catch (error) { if (error.name !== 'AbortError') reportError(error, { module: 'referrals', operation: 'share link' }); }
    }, { signal });
    // The legacy page intentionally generates this ticker randomly; it is not live data.
    const prefixes = ['077', '078', '076', '075', '070', '074'];
    function addTickerItem() {
      const phone = `${prefixes[Math.floor(Math.random() * prefixes.length)]}****${Math.floor(100 + Math.random() * 900)}`;
      const amount = Math.round(Math.floor(Math.random() * (50000 - 2000 + 1) + 2000) / 500) * 500;
      const item = document.createElement('div'); item.className = 'ticker-item';
      const user = document.createElement('span'); user.className = 'ticker-user'; user.textContent = `User ${phone} earned`;
      const value = document.createElement('span'); value.className = 'ticker-amount'; value.textContent = `UGX ${amount.toLocaleString()}`;
      item.append(user, value); ticker.prepend(item);
      if (ticker.children.length > 10) ticker.lastChild.remove();
    }
    for (let i = 0; i < 4; i++) addTickerItem();
    const interval = setInterval(addTickerItem, 3500);
    scope.onDispose(() => clearInterval(interval));
  },
  unmount() {}
};
