import { APP_VERSION } from '../version.js';
// Admin screens have their own layout, without the public header and footer.
const page = (title, bodyClass, body, script) => `<!doctype html>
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
  <script type="module" src="${script}"></script>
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
    <p class="muted small">Forgot your password? Reset it from your computer (see README).</p>
    <p class="small"><a href="/">← Back to website</a></p>
  </main>`, '/assets/js/admin/login.js');

export const adminPage = () => page('Admin', 'dash', `
  <aside class="side">
    <div class="side__head">${brand}<span class="version" title="Dashboard version">v${APP_VERSION}</span></div>
    <nav id="admin-tabs" aria-label="Admin sections"></nav>
  </aside>
  <div class="main">
    <header class="top">
      <h1 id="page-title">Dashboard</h1>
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
  </div>`, '/assets/js/admin/main.js');
