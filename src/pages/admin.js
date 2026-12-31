import { APP_VERSION } from '../version.js';
// Admin screens have their own layout, without the public header and footer.
const page = (title, bodyClass, body, ...scripts) => `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="robots" content="noindex, nofollow">
  <title>${title} | Camploverrentals.lk</title>
  <meta name="theme-color" content="#247977">
  <link rel="icon" href="/assets/icons/favicon-32.png" type="image/png" sizes="32x32">
  <link rel="icon" href="/assets/icons/favicon-192.png" type="image/png" sizes="192x192">
  <link rel="apple-touch-icon" href="/assets/icons/apple-touch-icon.png">
  <link rel="stylesheet" href="/assets/css/tokens.css">
  <link rel="stylesheet" href="/assets/css/admin.css">
  ${scripts.map((src) => `<script type="module" src="${src}"></script>`).join('\n  ')}
</head>
<body class="${bodyClass}">${body}</body>
</html>`;

const brand = '<div class="brand"><img src="/assets/icons/favicon-192.png" width="36" height="36" alt=""><span>Camploverrentals<small>Admin</small></span></div>';

export const loginPage = () => page('Admin login', 'login', `
  <main class="login__card">
    ${brand}
    <h1>Welcome back</h1>
    <p class="muted">Sign in to manage bookings and equipment.</p>
    <form id="login-form" method="post">
      <label>Email<input name="email" type="email" autocomplete="username" required></label>
      <label>Password<input name="password" type="password" autocomplete="current-password" required></label>
      <label class="check"><input type="checkbox" id="show-password"> Show password</label>
      <p id="login-error" role="alert"></p>
      <button type="submit" class="btn btn--primary">Sign in</button>
    </form>
    <details class="reset">
      <summary>Forgot / Reset password</summary>
      <p class="muted small">You need the recovery key that was saved for this website (see README). No email is sent.</p>
      <form id="reset-form" method="post">
        <label>Email<input name="email" type="email" autocomplete="username" required></label>
        <label>Recovery key<input name="recoveryKey" type="password" autocomplete="off" required></label>
        <label>New password (12+ characters)<input name="password" type="password" autocomplete="new-password" minlength="12" required></label>
        <label>Type it again<input name="again" type="password" autocomplete="new-password" minlength="12" required></label>
        <p id="reset-status" role="status"></p>
        <button type="submit" class="btn btn--ghost">Change password</button>
      </form>
    </details>
    <p class="small"><a href="/">← Back to website</a></p>
  </main>`, '/assets/js/admin/login.js', '/assets/js/admin/reset.js');

export const adminPage = () => page('Admin', 'dash', `
  <aside class="side" id="side">
    <div class="side__head">
      <div class="brand"><img src="/assets/icons/favicon-192.png" width="36" height="36" alt=""><span>Camploverrentals<small>Admin <span class="version" title="Dashboard version">v${APP_VERSION}</span></small></span></div>
      <button type="button" id="drawer-close" aria-label="Close menu">×</button>
    </div>
    <nav id="admin-tabs" aria-label="Admin sections"></nav>
  </aside>
  <div class="main">
    <header class="top">
      <div class="top__title">
        <button type="button" id="drawer-open" aria-label="Open menu" aria-controls="side" aria-expanded="false">☰</button>
        <h1 id="page-title">Dashboard</h1>
      </div>
      <div class="top__actions">
        <div class="who"><span id="admin-avatar" aria-hidden="true"></span><p id="admin-user">Loading…</p></div>
        <a class="btn btn--ghost" href="/" target="_blank" rel="noopener">View website</a>
        <button type="button" class="btn btn--ghost" id="logout">Log out</button>
      </div>
    </header>
    <main>
      <p id="admin-notice" role="alert"></p>
      <h2 class="sr-only">Section content</h2>
      <div id="admin-view"></div>
    </main>
  </div>
  <div class="drawer-backdrop" aria-hidden="true"></div>`, '/assets/js/admin/main.js');
