/* Shared list of authenticated app routes — used for route guards and safe redirects */
export const PROTECTED_PATHS = [
  '/dashboard',
  '/sessions',
  '/topics',
  '/goals',
  '/analytics',
  '/weekly-report',
  '/ai-insights',
  '/study-plan',
  '/profile',
  '/settings',
];

/* Validate a `from` location against known routes; fall back to /dashboard */
export const resolveAuthRedirect = (from) => {
  const path = typeof from === 'string' ? from.split(/[?#]/)[0] : '';
  return PROTECTED_PATHS.includes(path) ? path : '/dashboard';
};
