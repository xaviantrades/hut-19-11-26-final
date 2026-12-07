import { dashboardMarkup } from './markup.js';
import { dashboardMessages } from './messages.js';
import { mountWave } from '../../../components/wave-background.js';
import { bottomNavigation } from '../../../components/navigation/bottom-navigation.js';
import { routes } from '../../../data/page-registry.js';

export default {
  id: 'dashboard', title: 'HUT 8 AI — Dashboard',
  styles: ['./protected/popUpstyle.css', './protected/wave-background.css'],
  render({ legacyUrl }) {
    return `<div class="waves" aria-hidden="true"></div>${dashboardMarkup.replaceAll('{{CHATS_URL}}', `#${routes.CHATS}`)}${bottomNavigation({ current: 'dashboard', legacyUrl })}`;
  },
  mount({ root, scope, logger }) {
    const { signal } = scope;
    const popup = root.querySelector('#fullscreen-popup');
    const title = root.querySelector('#popup-title');
    const textbox = root.querySelector('#popup-textbox');
    if (!popup || !title || !textbox) throw new Error('Dashboard message popup is missing');
    for (const item of root.querySelectorAll('.ite')) {
      item.addEventListener('click', () => {
        const text = item.querySelector('.text')?.textContent || '';
        title.textContent = text.includes(': ') ? text.split(': ').slice(1).join(': ') : text;
        textbox.textContent = dashboardMessages[item.id] || 'Content coming soon...';
        popup.style.display = 'flex';
      }, { signal });
    }
    root.querySelector('#close-popup').addEventListener('click', () => { popup.style.display = 'none'; }, { signal });
    popup.addEventListener('click', event => { if (event.target === popup) popup.style.display = 'none'; }, { signal });
    // Preserve the legacy simulated member-count animation.
    const el = root.querySelector('#num');
    let value = 11051;
    const interval = setInterval(() => {
      const distance = value - 11051;
      const strength = Math.min(0.45, Math.abs(distance) * 0.08);
      value += Math.random() < 0.5 - Math.sign(distance) * strength ? 1 : -1;
      el.textContent = value;
      el.style.color = value === 11051 ? '#f5f5f5' : 'white';
    }, 5000);
    scope.onDispose(() => clearInterval(interval));
    scope.onDispose(mountWave(root.querySelector('.waves'), { onUnavailable: () => logger.warn('WebGL is unavailable', { module: 'wave-background' }) }));
  },
  unmount() {}
};
