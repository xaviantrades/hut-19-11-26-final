// Add a page here only after its legacy behavior has been migrated and tested.
export const routes = Object.freeze({ HOME: '/', AUTH: '/auth' });
export const pageRegistry = [
  { path: routes.HOME, title: 'Sign up or log in', load: () => import('../pages/public/authentication/page.js') },
  { path: routes.AUTH, title: 'Sign up or log in', load: () => import('../pages/public/authentication/page.js') }
];
