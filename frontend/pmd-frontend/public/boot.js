// Runs before the first paint. Applies the saved theme, and hides the prerendered home page for
// someone who probably has a session, so it does not flash before the app opens.
try {
  if (localStorage.getItem('pmd.theme') === 'light') document.body.dataset.theme = 'light'
} catch {
  // Storage blocked: the default theme stays.
}
if (location.pathname === '/' && /(^|;\s*)PMD_CSRF=/.test(document.cookie)) {
  document.documentElement.classList.add('has-session')
}
