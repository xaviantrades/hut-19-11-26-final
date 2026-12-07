import { navigationItems } from './navigation-items.js';
import { legacyPages, routes } from '../../data/page-registry.js';

// Unmigrated destinations temporarily use the original authenticated site.
export function bottomNavigation({ current, legacyUrl }) {
  const destinations = [
    { id: 'dashboard', href: `#${routes.DASHBOARD}` },
    { id: 'raffle', href: `#${routes.RAFFLE}` },
    { id: 'chats', href: `#${routes.CHATS}` },
    { id: 'ai', href: legacyUrl(legacyPages.AI) },
    { id: 'income', href: `#${routes.INCOME}` },
    { id: 'account', href: legacyUrl(legacyPages.ACCOUNT) }
  ];
  return `<nav class="nav" aria-label="Main navigation">${destinations.map((destination, i) =>
    `<a href="${destination.href}"${current === destination.id ? ' class="active" aria-current="page"' : ''}>${navigationItems[i].icon}${navigationItems[i].label}</a>`
  ).join('')}</nav>`;
}
