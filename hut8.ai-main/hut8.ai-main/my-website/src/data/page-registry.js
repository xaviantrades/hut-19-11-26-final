// Destinations still on the old server are listed here until individually migrated.
export const routes = Object.freeze({ HOME: '/', AUTH: '/auth', DASHBOARD: '/dashboard', RAFFLE: '/raffle', INCOME: '/bitcoin-income', CHATS: '/chats', REFERRALS: '/account/referrals' });
export const legacyPages = Object.freeze({
  RAFFLE: '/protected/raffle.html', CHATS: '/protected/chats.html', AI: '/protected/ai.html',
  INCOME: '/protected/bitcoin-income.html', ACCOUNT: '/protected/user-account.html'
});
export const pageRegistry = [
  { path: routes.HOME, title: 'Sign up or log in', load: () => import('../pages/public/authentication/page.js') },
  { path: routes.AUTH, title: 'Sign up or log in', load: () => import('../pages/public/authentication/page.js') },
  { path: routes.DASHBOARD, title: 'Dashboard', protected: true, load: () => import('../pages/protected/dashboard/page.js') },
  { path: routes.RAFFLE, title: 'Raffle', parent: routes.DASHBOARD, protected: true, load: () => import('../pages/protected/raffle/page.js') },
  { path: routes.INCOME, title: 'Crypto income', parent: routes.DASHBOARD, protected: true, load: () => import('../pages/protected/bitcoin-income/page.js') },
  { path: routes.CHATS, title: 'Announcements', parent: routes.DASHBOARD, protected: true, load: () => import('../pages/protected/chats/page.js') },
  { path: routes.REFERRALS, title: 'Referrals', parent: routes.DASHBOARD, protected: true, load: () => import('../pages/protected/referrals/page.js') }
];
