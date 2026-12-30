// One definition per editable table. The server validates with it and the
// admin page builds its forms from it.
// Field types: text, textarea, slug, money (rupees), int, bool, date, ref, list, pairs
const f = (name, label, type = 'text', extra = {}) => ({ name, label, type, ...extra });
const active = f('active', 'Visible on website', 'bool', { default: true });

export const RESOURCES = {
  products: {
    label: 'Products', table: 'products', title: 'name',
    fields: [
      f('name', 'Name', 'text', { required: true }), f('slug', 'URL name (e.g. blue-tent)', 'slug', { required: true }),
      f('category_id', 'Category', 'ref', { ref: 'categories', required: true }), f('summary', 'Description', 'textarea'),
      f('daily_rate_cents', 'Price per day (LKR)', 'money', { required: true }), f('weekly_rate_cents', 'Price per week (LKR, optional)', 'money', { nullable: true }),
      f('deposit_cents', 'Deposit (LKR)', 'money'), f('total_qty', 'Quantity owned', 'int', { required: true }),
      f('specs_json', 'Specifications (one per line, Name: value)', 'pairs'), f('included_json', 'Included items (one per line)', 'list'),
      f('rental_conditions', 'Rental conditions', 'textarea'), active,
    ],
  },
  categories: {
    label: 'Categories', table: 'categories', title: 'name',
    fields: [f('name', 'Name', 'text', { required: true }), f('slug', 'URL name', 'slug', { required: true }), f('sort_order', 'Order', 'int'), active],
  },
  packages: {
    label: 'Packages', table: 'rental_packages', title: 'name',
    fields: [
      f('name', 'Name', 'text', { required: true }), f('slug', 'URL name', 'slug', { required: true }), f('summary', 'Description', 'textarea'),
      f('discount_percent', 'Discount %', 'int', { max: 90 }),
      f('items', 'Items (one per line, product-url-name: quantity)', 'pairs', { virtual: true, required: true }), active,
    ],
  },
  blocks: {
    label: 'Maintenance', table: 'inventory_blocks', title: 'reason',
    fields: [
      f('product_id', 'Product', 'ref', { ref: 'products', required: true }), f('quantity', 'Quantity out of service', 'int', { required: true, min: 1 }),
      f('start_date', 'From', 'date', { required: true }), f('end_date', 'To', 'date', { required: true }), f('reason', 'Reason', 'text', { required: true }),
    ],
  },
  faqs: {
    label: 'FAQs', table: 'faqs', title: 'question',
    fields: [f('question', 'Question', 'text', { required: true }), f('answer', 'Answer', 'textarea', { required: true }), f('sort_order', 'Order', 'int'), active],
  },
  destinations: {
    label: 'Destinations', table: 'destinations', title: 'name',
    fields: [
      f('name', 'Name', 'text', { required: true }), f('slug', 'URL name', 'slug', { required: true }), f('location', 'Location'),
      f('body', 'Description', 'textarea', { required: true }), f('gear_json', 'Recommended category URL names (one per line)', 'list'), active,
    ],
  },
  testimonials: {
    label: 'Testimonials', table: 'testimonials', title: 'name',
    fields: [f('name', 'Customer name', 'text', { required: true }), f('body', 'Their words (only real reviews)', 'textarea', { required: true }), f('approved', 'Show on website', 'bool')],
  },
};

export const SETTINGS = [
  f('name', 'Business name'), f('whatsapp', 'WhatsApp (94XXXXXXXXX)'), f('phone', 'Phone'), f('email', 'Email'),
  f('address', 'Pickup address', 'textarea'), f('mapUrl', 'Google Maps link'),
  f('facebookUrl', 'Facebook page link'), f('instagramUrl', 'Instagram link'), f('youtubeUrl', 'YouTube link'), f('tiktokUrl', 'TikTok link'), f('heroTitle', 'Homepage heading'),
  f('heroText', 'Homepage text', 'textarea'), f('rentalRules', 'Rental rules (shown on booking page)', 'textarea'),
  f('paymentInstructions', 'Payment instructions (shown after booking)', 'textarea'), f('preview', 'Preview mode (demo banner, hidden from Google)', 'bool'),
];
