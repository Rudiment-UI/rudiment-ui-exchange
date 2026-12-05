/**
 * Full page load after an auth change. Identity sets the session cookie in the browser, and a
 * client-side transition may reach the server without it (per the @netlify/identity docs).
 */
export function hardNavigate(path: string) {
  window.location.href = path
}
