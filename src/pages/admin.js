export const admin = () => ({
  title: 'Admin',
  description: 'Admin area.',
  noindex: true,
  body: `<section class="section"><div class="container">
    <h1>Admin</h1>
    <p id="admin-user">Loading…</p>
    <h2>Contact messages</h2>
    <ul class="grid" id="admin-messages"></ul>
    <script type="module" src="/assets/js/admin.js"></script>
  </div></section>`,
});
