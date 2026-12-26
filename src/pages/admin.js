export const admin = () => ({
  title: 'Admin',
  description: 'Admin area.',
  noindex: true,
  body: `<section class="section admin"><div class="container">
    <h1>Admin</h1>
    <p id="admin-user">Loading…</p>
    <nav class="chips" id="admin-tabs" aria-label="Admin sections"></nav>
    <p id="admin-notice" role="alert"></p>
    <div id="admin-view"></div>
    <script type="module" src="/assets/js/admin/main.js"></script>
  </div></section>`,
});
