const STATUSES = ['pending', 'confirmed', 'ready', 'rented', 'returned', 'cancelled'];

export const admin = () => ({
  title: 'Admin',
  description: 'Admin area.',
  noindex: true,
  body: `<section class="section"><div class="container">
    <h1>Admin</h1>
    <p id="admin-user">Loading…</p>
    <h2>Bookings</h2>
    <form class="form" id="admin-filter">
      <label>Status<select name="status"><option value="">All</option>${STATUSES.map((s) => `<option>${s}</option>`).join('')}</select></label>
      <label>Search (reference, name, phone)<input name="search" maxlength="60"></label>
      <button class="btn btn--primary" type="submit">Show</button>
    </form>
    <p id="admin-notice" role="alert"></p>
    <ul class="grid" id="admin-bookings"></ul>
    <h2>Contact messages</h2>
    <ul class="grid" id="admin-messages"></ul>
    <script type="module" src="/assets/js/admin.js"></script>
  </div></section>`,
});
